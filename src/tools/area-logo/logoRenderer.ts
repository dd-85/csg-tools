const SHIELD_ASSET_PATH = './assets/csg_logo_shield.png'

/** Exact CSG wordmark green measured from the official working area logos */
export const AREA_LOGO_TEXT_COLOR = '#06551D'

/** Georgia Regular matches the official CSG serif wordmark across all reference logos */
export const AREA_LOGO_FONT_FAMILY = 'Georgia, "Times New Roman", Times, serif'

/** Native height of csg_logo_shield.png (515 × 616 px) for lossless shield rendering */
export const EXPORT_SHIELD_HEIGHT_PX = 616

/**
 * Typography & layout ratios relative to shield height H, calibrated directly
 * from the official CSG reference logos (Facility Management, Schließdienst,
 * Security, Wachdienst).
 */
const LAYOUT_RATIOS = {
  /** Font size for 1-line and 2-line layouts (flat cap-height ≈ 0.260 * H) */
  fontSize: 0.376,
  /** Horizontal gap from shield right edge to text origin */
  gap: 0.045,
  /** 1-line alphabetic baseline (optical center ≈ 0.515 * H) */
  singleBaselineY: 0.645,
  /** 2-line first line alphabetic baseline */
  twoLineBaseline1Y: 0.413,
  /** 2-line second line alphabetic baseline (line pitch = 0.427 * H) */
  twoLineBaseline2Y: 0.84,
  /** 3-line fallback font size */
  threeLineFontSize: 0.268,
  /** 3-line pitch */
  threeLinePitch: 0.305,
  /**
   * Maximum single-line text width (in multiples of H) before multi-word names
   * automatically wrap onto 2 lines.
   * Reference widths: SECURITY ≈ 1.85H, WACHDIENST ≈ 2.57H, SCHLIESSDIENST ≈ 3.19H,
   * FACILITY MANAGEMENT (1 line) ≈ 4.95H.
   */
  autoWrapThreshold: 3.4,
  /** Maximum 2-line width before allowing a 3-line balanced wrap (for very long names) */
  threeLineThreshold: 5.4,
} as const

export interface RenderAreaLogoOptions {
  /** Target shield height in pixels (defaults to native 616px) */
  shieldHeightPx?: number
  /** Automatically wrap long multi-word names onto 2 (or 3) balanced lines */
  autoWrap?: boolean
}

export interface RenderedLogoMetrics {
  width: number
  height: number
  lines: string[]
}

let cachedShieldPromise: Promise<HTMLImageElement> | null = null

export function loadShieldImage(): Promise<HTMLImageElement> {
  if (cachedShieldPromise) return cachedShieldPromise

  cachedShieldPromise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = (err) => {
      cachedShieldPromise = null
      reject(err)
    }
    img.src = SHIELD_ASSET_PATH
  })

  return cachedShieldPromise
}

/**
 * Splits tokens into 2 balanced lines minimizing the wider line's rendered width.
 */
function findBestTwoLineSplit(
  tokens: string[],
  joiner: (parts: string[]) => string,
  measure: (text: string) => number,
): [string, string] {
  let bestSplit = 1
  let bestScore = Number.POSITIVE_INFINITY

  for (let i = 1; i < tokens.length; i++) {
    const line1 = joiner(tokens.slice(0, i))
    const line2 = joiner(tokens.slice(i))
    const w1 = measure(line1)
    const w2 = measure(line2)
    // Primary objective: minimize max width; slight tie-breaker for balanced lines
    const score = Math.max(w1, w2) + Math.abs(w1 - w2) * 0.05
    if (score < bestScore) {
      bestScore = score
      bestSplit = i
    }
  }

  return [joiner(tokens.slice(0, bestSplit)), joiner(tokens.slice(bestSplit))]
}

/**
 * Splits tokens into 3 balanced lines minimizing the widest line's rendered width.
 */
function findBestThreeLineSplit(
  tokens: string[],
  measure: (text: string) => number,
): [string, string, string] {
  let bestI = 1
  let bestJ = 2
  let bestScore = Number.POSITIVE_INFINITY

  for (let i = 1; i < tokens.length - 1; i++) {
    for (let j = i + 1; j < tokens.length; j++) {
      const l1 = tokens.slice(0, i).join(' ')
      const l2 = tokens.slice(i, j).join(' ')
      const l3 = tokens.slice(j).join(' ')
      const w1 = measure(l1)
      const w2 = measure(l2)
      const w3 = measure(l3)
      const maxW = Math.max(w1, w2, w3)
      const minW = Math.min(w1, w2, w3)
      const score = maxW + (maxW - minW) * 0.05
      if (score < bestScore) {
        bestScore = score
        bestI = i
        bestJ = j
      }
    }
  }

  return [
    tokens.slice(0, bestI).join(' '),
    tokens.slice(bestI, bestJ).join(' '),
    tokens.slice(bestJ).join(' '),
  ]
}

/**
 * Computes the uppercase lines for the working area logo.
 * - Explicit newlines entered by the user are always respected (max 3 lines).
 * - Otherwise, long multi-word (or hyphenated) names wrap cleanly into balanced lines.
 */
export function computeLogoLines(
  rawInput: string,
  ctx: CanvasRenderingContext2D,
  shieldHeightPx: number,
  autoWrap: boolean,
): string[] {
  const normalized = rawInput.replace(/\r\n/g, '\n')
  const manualLines = normalized
    .split('\n')
    .map((line) => line.trim().replace(/\s+/g, ' ').toUpperCase())
    .filter((line) => line.length > 0)

  if (manualLines.length === 0) {
    return []
  }

  // Respect explicit multi-line input from the user
  if (manualLines.length > 1) {
    if (manualLines.length <= 3) return manualLines
    return [manualLines[0], manualLines[1], manualLines.slice(2).join(' ')]
  }

  const singleLine = manualLines[0]
  if (!autoWrap) {
    return [singleLine]
  }

  const fontSize = shieldHeightPx * LAYOUT_RATIOS.fontSize
  ctx.font = `400 ${fontSize}px ${AREA_LOGO_FONT_FAMILY}`
  const measure = (text: string) => ctx.measureText(text).width

  const maxSingleWidth = shieldHeightPx * LAYOUT_RATIOS.autoWrapThreshold
  if (measure(singleLine) <= maxSingleWidth) {
    return [singleLine]
  }

  const words = singleLine.split(' ')
  if (words.length >= 2) {
    const [l1, l2] = findBestTwoLineSplit(words, (parts) => parts.join(' '), measure)
    const maxTwoLineWidth = Math.max(measure(l1), measure(l2))

    if (
      words.length >= 3 &&
      maxTwoLineWidth > shieldHeightPx * LAYOUT_RATIOS.threeLineThreshold
    ) {
      return findBestThreeLineSplit(words, measure)
    }
    return [l1, l2]
  }

  // Single hyphenated compound word that exceeds threshold (e.g. "OBJEKT-SICHERHEIT")
  if (singleLine.includes('-')) {
    const segments = singleLine
      .split('-')
      .map((s) => s.trim())
      .filter(Boolean)
    if (segments.length >= 2) {
      const [l1, l2] = findBestTwoLineSplit(
        segments,
        (parts) => parts.join('-'),
        measure,
      )
      return [`${l1}-`, l2]
    }
  }

  return [singleLine]
}

/**
 * Finds the rightmost non-transparent pixel column in a canvas so the exported
 * PNG matches the tight horizontal crop of the reference logos without clipping
 * serif overhangs.
 */
function findTightRightEdge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  minWidth: number,
): number {
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  for (let x = width - 1; x >= minWidth; x--) {
    for (let y = 0; y < height; y++) {
      const alpha = data[(y * width + x) * 4 + 3]
      if (alpha > 4) {
        return x + 1
      }
    }
  }
  return minWidth
}

/**
 * Renders the CSG shield + working area wordmark onto the target canvas with a
 * transparent background and tight bounding box.
 */
export async function renderAreaLogoToCanvas(
  canvas: HTMLCanvasElement,
  workingAreaText: string,
  options: RenderAreaLogoOptions = {},
): Promise<RenderedLogoMetrics> {
  const shieldHeightPx = options.shieldHeightPx ?? EXPORT_SHIELD_HEIGHT_PX
  const autoWrap = options.autoWrap ?? true

  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready
  }

  const shieldImg = await loadShieldImage()
  const shieldAspect = shieldImg.naturalWidth / shieldImg.naturalHeight
  const shieldWidthPx = Math.round(shieldHeightPx * shieldAspect)

  const scratch = document.createElement('canvas')
  const scratchCtx = scratch.getContext('2d')
  if (!scratchCtx) {
    return { width: shieldWidthPx, height: shieldHeightPx, lines: [] }
  }

  const lines = computeLogoLines(workingAreaText, scratchCtx, shieldHeightPx, autoWrap)

  if (lines.length === 0) {
    canvas.width = shieldWidthPx
    canvas.height = shieldHeightPx
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, shieldWidthPx, shieldHeightPx)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(shieldImg, 0, 0, shieldWidthPx, shieldHeightPx)
    }
    return { width: shieldWidthPx, height: shieldHeightPx, lines: [] }
  }

  const isThreeLines = lines.length >= 3
  const fontSize =
    shieldHeightPx *
    (isThreeLines ? LAYOUT_RATIOS.threeLineFontSize : LAYOUT_RATIOS.fontSize)

  scratchCtx.font = `400 ${fontSize}px ${AREA_LOGO_FONT_FAMILY}`

  const gapPx = shieldHeightPx * LAYOUT_RATIOS.gap
  const textX = shieldWidthPx + gapPx

  let maxMeasuredRight = 0
  for (const line of lines) {
    const metrics = scratchCtx.measureText(line)
    const rightExtent = Math.max(
      metrics.width,
      metrics.actualBoundingBoxRight ?? metrics.width,
    )
    if (rightExtent > maxMeasuredRight) {
      maxMeasuredRight = rightExtent
    }
  }

  // Allocate generous scratch width so serifs/kerning are never clipped, then tight-crop
  const safetyPad = Math.ceil(fontSize * 0.4)
  const scratchWidth = Math.max(
    shieldWidthPx + 1,
    Math.ceil(textX + maxMeasuredRight + safetyPad),
  )

  scratch.width = scratchWidth
  scratch.height = shieldHeightPx

  scratchCtx.clearRect(0, 0, scratchWidth, shieldHeightPx)
  scratchCtx.imageSmoothingEnabled = true
  scratchCtx.imageSmoothingQuality = 'high'

  // 1. Draw shield flush on the left spanning full height
  scratchCtx.drawImage(shieldImg, 0, 0, shieldWidthPx, shieldHeightPx)

  // 2. Draw serif working area text in official CSG green
  scratchCtx.font = `400 ${fontSize}px ${AREA_LOGO_FONT_FAMILY}`
  scratchCtx.fillStyle = AREA_LOGO_TEXT_COLOR
  scratchCtx.textAlign = 'left'
  scratchCtx.textBaseline = 'alphabetic'

  if (lines.length === 1) {
    const baselineY = shieldHeightPx * LAYOUT_RATIOS.singleBaselineY
    scratchCtx.fillText(lines[0], textX, baselineY)
  } else if (lines.length === 2) {
    scratchCtx.fillText(
      lines[0],
      textX,
      shieldHeightPx * LAYOUT_RATIOS.twoLineBaseline1Y,
    )
    scratchCtx.fillText(
      lines[1],
      textX,
      shieldHeightPx * LAYOUT_RATIOS.twoLineBaseline2Y,
    )
  } else {
    // 3 lines vertically centered on the shield
    const capH = fontSize * 0.693
    const pitch = shieldHeightPx * LAYOUT_RATIOS.threeLinePitch
    const totalBlockH = pitch * 2 + capH
    const topY = (shieldHeightPx - totalBlockH) / 2
    const firstBaseline = topY + capH
    lines.slice(0, 3).forEach((line, idx) => {
      scratchCtx.fillText(line, textX, firstBaseline + idx * pitch)
    })
  }

  const finalWidth = findTightRightEdge(
    scratchCtx,
    scratchWidth,
    shieldHeightPx,
    shieldWidthPx,
  )

  canvas.width = finalWidth
  canvas.height = shieldHeightPx

  const outCtx = canvas.getContext('2d')
  if (outCtx) {
    outCtx.clearRect(0, 0, finalWidth, shieldHeightPx)
    outCtx.drawImage(
      scratch,
      0,
      0,
      finalWidth,
      shieldHeightPx,
      0,
      0,
      finalWidth,
      shieldHeightPx,
    )
  }

  return {
    width: finalWidth,
    height: shieldHeightPx,
    lines,
  }
}

/**
 * Builds a clean, filesystem-safe PNG filename such as "CSG_Facility_Management.png".
 */
export function buildAreaLogoFilename(workingAreaText: string): string {
  const cleaned = workingAreaText
    .trim()
    .replace(/ä/gi, (m) => (m === 'Ä' ? 'Ae' : 'ae'))
    .replace(/ö/gi, (m) => (m === 'Ö' ? 'Oe' : 'oe'))
    .replace(/ü/gi, (m) => (m === 'Ü' ? 'Ue' : 'ue'))
    .replace(/ß/g, 'ss')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')

  return cleaned ? `CSG_${cleaned}.png` : 'CSG_Bereichslogo.png'
}

/**
 * Renders the working area logo at full native resolution and downloads it as a PNG.
 */
export async function exportAreaLogoPng(
  workingAreaText: string,
  options: RenderAreaLogoOptions = {},
): Promise<{ filename: string; width: number; height: number }> {
  const canvas = document.createElement('canvas')
  const metrics = await renderAreaLogoToCanvas(canvas, workingAreaText, {
    shieldHeightPx: options.shieldHeightPx ?? EXPORT_SHIELD_HEIGHT_PX,
    autoWrap: options.autoWrap ?? true,
  })

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result)
      else reject(new Error('PNG-Blob konnte nicht erstellt werden.'))
    }, 'image/png')
  })

  const filename = buildAreaLogoFilename(workingAreaText)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)

  return { filename, width: metrics.width, height: metrics.height }
}
