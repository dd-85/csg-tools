import {
  CARD_BRAND_COLORS,
  CARD_HEIGHT_MM,
  CARD_WIDTH_MM,
  COMPANY_FOOTER_LINES,
  LOGO_FULL_MM,
  PHOTO_FRAME_MM,
  WATERMARK_SHIELD_MM,
} from './constants'
import type { CardSide, EmployeeCardData, PhotoCrop } from './types'

const imageCache = new Map<string, Promise<HTMLImageElement>>()

export function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src)
  if (cached) return cached

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = (err) => {
      imageCache.delete(src)
      reject(err)
    }
    img.src = src
  })

  imageCache.set(src, promise)
  return promise
}

async function getBrandAssets(): Promise<{
  fullLogo: HTMLImageElement
  shieldLogo: HTMLImageElement
}> {
  const [fullLogo, shieldLogo] = await Promise.all([
    loadImage('./assets/csg_logo_shield_full.png'),
    loadImage('./assets/csg_logo_shield.png'),
  ])
  return { fullLogo, shieldLogo }
}

/**
 * Draw single-line text that shrinks cleanly if it exceeds maxWidthPx.
 */
function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseFontSizePx: number,
  minFontSizePx: number,
  weight: number,
  color: string,
  align: CanvasTextAlign = 'left',
): number {
  let fontSize = baseFontSizePx
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'

  ctx.font = `${weight} ${fontSize}px Inter, "Open Sans", system-ui, sans-serif`
  let measured = ctx.measureText(text).width

  if (measured > maxWidth && maxWidth > 0) {
    const ratio = maxWidth / measured
    fontSize = Math.max(minFontSizePx, fontSize * ratio)
    ctx.font = `${weight} ${fontSize}px Inter, "Open Sans", system-ui, sans-serif`
    measured = ctx.measureText(text).width
  }

  ctx.fillText(text, x, y, maxWidth > 0 ? maxWidth : undefined)
  return Math.min(measured, maxWidth)
}

/**
 * Draw up to 2 lines of wrapped text (used for long function titles on the front).
 */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  firstBaselineY: number,
  lineHeightPx: number,
  maxWidth: number,
  baseFontSizePx: number,
  weight: number,
  color: string,
) {
  ctx.fillStyle = color
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `${weight} ${baseFontSizePx}px Inter, "Open Sans", system-ui, sans-serif`

  if (ctx.measureText(text).width <= maxWidth) {
    ctx.fillText(text, x, firstBaselineY)
    return
  }

  const words = text.trim().split(/\s+/)
  if (words.length <= 1) {
    drawFittedText(
      ctx,
      text,
      x,
      firstBaselineY,
      maxWidth,
      baseFontSizePx,
      baseFontSizePx * 0.65,
      weight,
      color,
    )
    return
  }

  let line1 = ''
  let splitIdx = words.length
  for (let i = 0; i < words.length; i++) {
    const candidate = line1 ? `${line1} ${words[i]}` : words[i]
    if (ctx.measureText(candidate).width <= maxWidth) {
      line1 = candidate
    } else {
      splitIdx = i
      break
    }
  }

  if (!line1) {
    line1 = words[0]
    splitIdx = 1
  }

  const line2 = words.slice(splitIdx).join(' ')
  drawFittedText(
    ctx,
    line1,
    x,
    firstBaselineY,
    maxWidth,
    baseFontSizePx,
    baseFontSizePx * 0.7,
    weight,
    color,
  )
  if (line2) {
    drawFittedText(
      ctx,
      line2,
      x,
      firstBaselineY + lineHeightPx,
      maxWidth,
      baseFontSizePx,
      baseFontSizePx * 0.7,
      weight,
      color,
    )
  }
}

/**
 * Draws the employee photo cropped cleanly into the 30×40 mm box with cover-fit, zoom, pan, and rotation.
 */
function drawCroppedPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  frameX: number,
  frameY: number,
  frameW: number,
  frameH: number,
  crop: PhotoCrop,
) {
  const rotRad = (crop.rotation * Math.PI) / 180
  const isRotated90 = crop.rotation === 90 || crop.rotation === 270
  const effW = isRotated90 ? img.naturalHeight : img.naturalWidth
  const effH = isRotated90 ? img.naturalWidth : img.naturalHeight

  if (effW <= 0 || effH <= 0) return

  // Scale to cover the frame completely at zoom=1
  const coverScale = Math.max(frameW / effW, frameH / effH)
  const scale = coverScale * Math.max(1, crop.zoom)

  const drawnW = effW * scale
  const drawnH = effH * scale

  // Max pan distance in each axis so image always covers the frame with zero white gaps
  const maxPanX = Math.max(0, (drawnW - frameW) / 2)
  const maxPanY = Math.max(0, (drawnH - frameH) / 2)

  const cx = frameX + frameW / 2 + crop.offsetX * maxPanX
  const cy = frameY + frameH / 2 + crop.offsetY * maxPanY

  ctx.save()
  ctx.beginPath()
  ctx.rect(frameX, frameY, frameW, frameH)
  ctx.clip()

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  ctx.translate(cx, cy)
  ctx.rotate(rotRad)
  ctx.drawImage(
    img,
    (-img.naturalWidth * scale) / 2,
    (-img.naturalHeight * scale) / 2,
    img.naturalWidth * scale,
    img.naturalHeight * scale,
  )
  ctx.restore()
}

export interface RenderCardOptions {
  /** Target resolution in DPI (e.g. 300 for live preview, 600 for print PDF) */
  dpi?: number
  /** Show helper placeholders in interactive preview (always false for print export) */
  showPlaceholders?: boolean
}

/**
 * Renders a single CR80 card (85.6 × 54.0 mm) to the given canvas with exact template coordinates.
 */
export async function renderCardToCanvas(
  canvas: HTMLCanvasElement,
  card: EmployeeCardData,
  side: CardSide,
  options: RenderCardOptions = {},
): Promise<void> {
  const dpi = options.dpi ?? 300
  const showPlaceholders = options.showPlaceholders ?? false

  // Ensure self-hosted Inter font is loaded before drawing
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready
  }

  const pxPerMm = dpi / 25.4
  const widthPx = Math.round(CARD_WIDTH_MM * pxPerMm)
  const heightPx = Math.round(CARD_HEIGHT_MM * pxPerMm)

  if (canvas.width !== widthPx) canvas.width = widthPx
  if (canvas.height !== heightPx) canvas.height = heightPx

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const mm = (val: number) => val * pxPerMm

  const [{ fullLogo, shieldLogo }, photoImg] = await Promise.all([
    getBrandAssets(),
    side === 'front' && card.photoDataUrl
      ? loadImage(card.photoDataUrl).catch(() => null)
      : Promise.resolve(null),
  ])

  // Clear white card background
  ctx.save()
  ctx.fillStyle = CARD_BRAND_COLORS.white
  ctx.fillRect(0, 0, widthPx, heightPx)

  if (side === 'front') {
    renderFront(ctx, mm, card, fullLogo, photoImg, showPlaceholders)
  } else {
    renderBack(ctx, mm, card, fullLogo, shieldLogo, showPlaceholders)
  }

  ctx.restore()
}

function renderFront(
  ctx: CanvasRenderingContext2D,
  mm: (val: number) => number,
  card: EmployeeCardData,
  fullLogo: HTMLImageElement,
  photoImg: HTMLImageElement | null,
  showPlaceholders: boolean,
) {
  // 1. CSG Full Logo (Top-Left)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(
    fullLogo,
    mm(LOGO_FULL_MM.x),
    mm(LOGO_FULL_MM.y),
    mm(LOGO_FULL_MM.width),
    mm(LOGO_FULL_MM.height),
  )

  // 2. Department Headline ("Wach- und Objektschutz")
  const departmentText = card.department.trim() || 'Wach- und Objektschutz'
  drawFittedText(
    ctx,
    departmentText,
    mm(2.0),
    mm(24.1),
    mm(49.2),
    mm(3.65),
    mm(2.5),
    700,
    CARD_BRAND_COLORS.black,
  )

  // 3. Function Title ({{FUNCTION}})
  const fnText = card.functionTitle.trim()
  if (fnText) {
    drawWrappedText(
      ctx,
      fnText,
      mm(2.0),
      mm(28.0),
      mm(4.0),
      mm(49.2),
      mm(3.45),
      400,
      CARD_BRAND_COLORS.black,
    )
  } else if (showPlaceholders) {
    drawFittedText(
      ctx,
      'Funktion',
      mm(2.0),
      mm(28.0),
      mm(49.2),
      mm(3.45),
      mm(2.5),
      400,
      '#9CA3AF',
    )
  }

  // 4. Employee Photo Frame (30×40 mm, Top-Right)
  const px = mm(PHOTO_FRAME_MM.x)
  const py = mm(PHOTO_FRAME_MM.y)
  const pw = mm(PHOTO_FRAME_MM.width)
  const ph = mm(PHOTO_FRAME_MM.height)

  if (photoImg) {
    drawCroppedPhoto(ctx, photoImg, px, py, pw, ph, card.photoCrop)
    // Crisp subtle hairline border matching template precision
    ctx.strokeStyle = '#D1D5DB'
    ctx.lineWidth = mm(0.12)
    ctx.strokeRect(px, py, pw, ph)
  } else {
    if (showPlaceholders) {
      ctx.fillStyle = CARD_BRAND_COLORS.placeholderBg
      ctx.fillRect(px, py, pw, ph)
    }
    ctx.strokeStyle = CARD_BRAND_COLORS.photoBorder
    ctx.lineWidth = mm(0.18)
    ctx.strokeRect(px, py, pw, ph)

    if (showPlaceholders) {
      ctx.fillStyle = CARD_BRAND_COLORS.placeholderText
      ctx.font = `500 ${mm(2.5)}px Inter, system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Mitarbeiterfoto', px + pw / 2, py + ph / 2 - mm(1.6))
      ctx.font = `400 ${mm(2.0)}px Inter, system-ui, sans-serif`
      ctx.fillText('30 × 40 mm', px + pw / 2, py + ph / 2 + mm(2.0))
    }
  }

  // 5. Bottom-Left: Dienstausweis-Nr.: + Value right next to label
  const bottomBaselineY = mm(46.5)
  const labelFontSize = mm(2.95)
  const dienstLabel = 'Dienstausweis-Nr.:'

  ctx.font = `600 ${labelFontSize}px Inter, "Open Sans", system-ui, sans-serif`
  ctx.fillStyle = CARD_BRAND_COLORS.green
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(dienstLabel, mm(2.0), bottomBaselineY)

  const dienstLabelW = ctx.measureText(dienstLabel).width
  const dienstValueX = mm(2.0) + dienstLabelW + mm(1.2)
  const dienstMaxRight = card.showBewacherId ? mm(49.8) : mm(83.6)
  const dienstMaxW = Math.max(mm(8), dienstMaxRight - dienstValueX)

  const dienstVal = card.dienstausweisNr.trim()
  if (dienstVal) {
    drawFittedText(
      ctx,
      dienstVal,
      dienstValueX,
      bottomBaselineY,
      dienstMaxW,
      labelFontSize,
      mm(1.9),
      500,
      CARD_BRAND_COLORS.black,
    )
  } else if (showPlaceholders) {
    drawFittedText(
      ctx,
      '—',
      dienstValueX,
      bottomBaselineY,
      dienstMaxW,
      labelFontSize,
      mm(2.0),
      400,
      '#9CA3AF',
    )
  }

  // 6. Bottom-Right: Bewacher-ID: + Value right next to label (ONLY when showBewacherId is checked)
  if (card.showBewacherId) {
    const bewacherLabel = 'Bewacher-ID:'
    const bewacherStartX = mm(51.3)

    ctx.font = `600 ${labelFontSize}px Inter, "Open Sans", system-ui, sans-serif`
    ctx.fillStyle = CARD_BRAND_COLORS.green
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(bewacherLabel, bewacherStartX, bottomBaselineY)

    const bewacherLabelW = ctx.measureText(bewacherLabel).width
    const bewacherValueX = bewacherStartX + bewacherLabelW + mm(1.0)
    const bewacherMaxW = Math.max(mm(6), mm(83.6) - bewacherValueX)

    const bewacherVal = card.bewacherId.trim()
    if (bewacherVal) {
      drawFittedText(
        ctx,
        bewacherVal,
        bewacherValueX,
        bottomBaselineY,
        bewacherMaxW,
        labelFontSize,
        mm(1.85),
        500,
        CARD_BRAND_COLORS.black,
      )
    } else if (showPlaceholders) {
      drawFittedText(
        ctx,
        '—',
        bewacherValueX,
        bottomBaselineY,
        bewacherMaxW,
        labelFontSize,
        mm(2.0),
        400,
        '#9CA3AF',
      )
    }
  }
}

function renderBack(
  ctx: CanvasRenderingContext2D,
  mm: (val: number) => number,
  card: EmployeeCardData,
  fullLogo: HTMLImageElement,
  shieldLogo: HTMLImageElement,
  showPlaceholders: boolean,
) {
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // 1. Watermark Shield (Right background, 20% opacity)
  ctx.save()
  ctx.globalAlpha = WATERMARK_SHIELD_MM.opacity
  ctx.drawImage(
    shieldLogo,
    mm(WATERMARK_SHIELD_MM.x),
    mm(WATERMARK_SHIELD_MM.y),
    mm(WATERMARK_SHIELD_MM.width),
    mm(WATERMARK_SHIELD_MM.height),
  )
  ctx.restore()

  // 2. CSG Full Logo (Top-Left)
  ctx.drawImage(
    fullLogo,
    mm(LOGO_FULL_MM.x),
    mm(LOGO_FULL_MM.y),
    mm(LOGO_FULL_MM.width),
    mm(LOGO_FULL_MM.height),
  )

  // 3. Top-Right: Ausweis-Nr.: label + value BELOW label
  const ausweisLabelX = mm(61.5)
  const ausweisLabelY = mm(9.2)
  const labelFontSize = mm(2.95)

  ctx.font = `600 ${labelFontSize}px Inter, "Open Sans", system-ui, sans-serif`
  ctx.fillStyle = CARD_BRAND_COLORS.green
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('Ausweis-Nr.:', ausweisLabelX, ausweisLabelY)

  const backAusweisVal = card.backAusweisNr.trim()
  if (backAusweisVal) {
    drawFittedText(
      ctx,
      backAusweisVal,
      ausweisLabelX,
      mm(13.1),
      mm(22.0),
      mm(2.95),
      mm(2.0),
      500,
      CARD_BRAND_COLORS.black,
    )
  } else if (showPlaceholders) {
    drawFittedText(
      ctx,
      'Ausweis-Nr.',
      ausweisLabelX,
      mm(13.1),
      mm(22.0),
      mm(2.7),
      mm(2.0),
      400,
      '#9CA3AF',
    )
  }

  // 4. Employee Name ({{NAME}}, CSG Green semibold)
  const nameVal = card.name.trim()
  if (nameVal) {
    drawFittedText(
      ctx,
      nameVal,
      mm(2.1),
      mm(22.9),
      mm(52.0),
      mm(3.2),
      mm(2.2),
      600,
      CARD_BRAND_COLORS.green,
    )
  } else if (showPlaceholders) {
    drawFittedText(
      ctx,
      'Vor- und Nachname',
      mm(2.1),
      mm(22.9),
      mm(52.0),
      mm(3.1),
      mm(2.2),
      500,
      '#9CA3AF',
    )
  }

  // 5. Unterschrift + green underline
  const sigFontSize = mm(3.0)
  ctx.font = `600 ${sigFontSize}px Inter, "Open Sans", system-ui, sans-serif`
  ctx.fillStyle = CARD_BRAND_COLORS.green
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'

  const unterschriftLabel = 'Unterschrift:'
  ctx.fillText(unterschriftLabel, mm(2.1), mm(29.7))
  const uWidth = ctx.measureText(unterschriftLabel).width

  ctx.strokeStyle = CARD_BRAND_COLORS.green
  ctx.lineWidth = mm(0.36)
  ctx.beginPath()
  ctx.moveTo(mm(2.1) + uWidth + mm(0.3), mm(29.75))
  ctx.lineTo(mm(51.0), mm(29.75))
  ctx.stroke()

  // 6. Geschäftsführung + green underline
  const gfLabel = 'Geschäftsführung:'
  ctx.fillText(gfLabel, mm(2.1), mm(36.55))
  const gfWidth = ctx.measureText(gfLabel).width

  ctx.beginPath()
  ctx.moveTo(mm(2.1) + gfWidth + mm(0.3), mm(36.6))
  ctx.lineTo(mm(51.3), mm(36.6))
  ctx.stroke()

  // 7. Company Footer Block (Bottom Center)
  const centerX = mm(CARD_WIDTH_MM / 2)
  const footerStartY = mm(45.7)
  const footerLineGap = mm(2.1)
  const footerSize = mm(2.05)

  ctx.fillStyle = CARD_BRAND_COLORS.black
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  COMPANY_FOOTER_LINES.forEach((line, idx) => {
    ctx.font = `${line.bold ? 700 : 400} ${footerSize}px Inter, "Open Sans", system-ui, sans-serif`
    ctx.fillText(line.text, centerX, footerStartY + idx * footerLineGap)
  })
}
