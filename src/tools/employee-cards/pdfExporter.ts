import { PDFDocument, rgb } from 'pdf-lib'
import {
  CARD_HEIGHT_MM,
  CARD_SLOTS_MM,
  CARD_WIDTH_MM,
  SHEET_SIZE_MM,
} from './constants'
import { renderCardToCanvas } from './cardRenderer'
import type {
  CardSide,
  CardSlotIndex,
  EmployeeCardData,
  PrintCalibration,
} from './types'

const MM_TO_PT = 72 / 25.4

function mmToPt(mm: number): number {
  return mm * MM_TO_PT
}

async function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b)
      else reject(new Error('Canvas konnte nicht als PNG exportiert werden.'))
    }, 'image/png')
  })
  const buffer = await blob.arrayBuffer()
  return new Uint8Array(buffer)
}

export interface ExportSlotItem {
  slotIndex: CardSlotIndex
  card: EmployeeCardData
}

/**
 * Generates a print-ready 120 × 120 mm PDF containing ONLY the requested side (front or back)
 * for 1 or 2 cards placed at the exact Card_Layout.jpg coordinates.
 */
export async function generateCardLayoutPdf(
  items: ExportSlotItem[],
  side: CardSide,
  calibration: PrintCalibration,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create()
  pdfDoc.setTitle(
    `CSG GmbH Dienstausweis (${side === 'front' ? 'Vorderseite' : 'Rückseite'})`,
  )
  pdfDoc.setCreator('CSG Tools — Dienstausweis-Generator')

  const sheetPt = mmToPt(SHEET_SIZE_MM)
  const page = pdfDoc.addPage([sheetPt, sheetPt])

  // Pure white sheet background
  page.drawRectangle({
    x: 0,
    y: 0,
    width: sheetPt,
    height: sheetPt,
    color: rgb(1, 1, 1),
  })

  const offscreen = document.createElement('canvas')

  for (const item of items) {
    const slot = CARD_SLOTS_MM[item.slotIndex]
    await renderCardToCanvas(offscreen, item.card, side, {
      dpi: 600,
      showPlaceholders: false,
    })

    const pngBytes = await canvasToPngBytes(offscreen)
    const pngImage = await pdfDoc.embedPng(pngBytes)

    const xMm = slot.x + calibration.offsetXMm
    const yTopMm = slot.y + calibration.offsetYMm
    // PDF coordinate origin is bottom-left
    const pdfX = mmToPt(xMm)
    const pdfY = mmToPt(SHEET_SIZE_MM - (yTopMm + CARD_HEIGHT_MM))
    const cardW = mmToPt(CARD_WIDTH_MM)
    const cardH = mmToPt(CARD_HEIGHT_MM)

    page.drawImage(pngImage, {
      x: pdfX,
      y: pdfY,
      width: cardW,
      height: cardH,
    })

    if (calibration.showCutBorder) {
      page.drawRectangle({
        x: pdfX,
        y: pdfY,
        width: cardW,
        height: cardH,
        borderColor: rgb(0.75, 0.75, 0.75),
        borderWidth: 0.4,
      })
    }
  }

  return pdfDoc.save()
}

/**
 * Generates an optional 120 × 120 mm alignment test PDF showing the exact card slot outlines
 * + millimeter calibration ticks so the client can test tray alignment on plain paper.
 */
export async function generateCalibrationTestPdf(
  calibration: PrintCalibration,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create()
  pdfDoc.setTitle('CSG GmbH Druckträger-Kalibrierung (120 × 120 mm)')

  const sheetPt = mmToPt(SHEET_SIZE_MM)
  const page = pdfDoc.addPage([sheetPt, sheetPt])

  page.drawRectangle({
    x: 0,
    y: 0,
    width: sheetPt,
    height: sheetPt,
    color: rgb(1, 1, 1),
  })

  for (const slot of CARD_SLOTS_MM) {
    const xMm = slot.x + calibration.offsetXMm
    const yTopMm = slot.y + calibration.offsetYMm
    const pdfX = mmToPt(xMm)
    const pdfY = mmToPt(SHEET_SIZE_MM - (yTopMm + CARD_HEIGHT_MM))
    const cardW = mmToPt(CARD_WIDTH_MM)
    const cardH = mmToPt(CARD_HEIGHT_MM)

    // Exact card outline in black
    page.drawRectangle({
      x: pdfX,
      y: pdfY,
      width: cardW,
      height: cardH,
      borderColor: rgb(0, 0, 0),
      borderWidth: 0.7,
    })

    // Subtle ±1 mm and ±2 mm red helper ticks on all 4 sides
    const tickLen = mmToPt(6)
    const cx = pdfX + cardW / 2
    const cy = pdfY + cardH / 2

    for (const deltaMm of [-2, -1, 1, 2]) {
      const d = mmToPt(deltaMm)
      // Top & bottom horizontal ticks
      page.drawLine({
        start: { x: cx - tickLen / 2, y: pdfY + cardH + d },
        end: { x: cx + tickLen / 2, y: pdfY + cardH + d },
        thickness: 0.35,
        color: rgb(0.85, 0.15, 0.15),
      })
      page.drawLine({
        start: { x: cx - tickLen / 2, y: pdfY + d },
        end: { x: cx + tickLen / 2, y: pdfY + d },
        thickness: 0.35,
        color: rgb(0.85, 0.15, 0.15),
      })
      // Left & right vertical ticks
      page.drawLine({
        start: { x: pdfX + d, y: cy - tickLen / 2 },
        end: { x: pdfX + d, y: cy + tickLen / 2 },
        thickness: 0.35,
        color: rgb(0.85, 0.15, 0.15),
      })
      page.drawLine({
        start: { x: pdfX + cardW + d, y: cy - tickLen / 2 },
        end: { x: pdfX + cardW + d, y: cy + tickLen / 2 },
        thickness: 0.35,
        color: rgb(0.85, 0.15, 0.15),
      })
    }
  }

  return pdfDoc.save()
}

export function triggerPdfDownload(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

export function buildExportFilename(
  items: ExportSlotItem[],
  side: CardSide,
): string {
  const dateStr = new Date().toISOString().slice(0, 10)
  const sideLabel = side === 'front' ? 'Vorderseite' : 'Rueckseite'
  if (items.length === 1) {
    const rawName =
      items[0].card.name.trim() ||
      items[0].card.dienstausweisNr.trim() ||
      `Karte${items[0].slotIndex + 1}`
    const safeName = rawName
      .replace(/[äÄ]/g, 'ae')
      .replace(/[öÖ]/g, 'oe')
      .replace(/[üÜ]/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 32)
    return `CSG_Dienstausweis_${safeName}_${sideLabel}_${dateStr}.pdf`
  }
  return `CSG_Dienstausweise_2x_${sideLabel}_${dateStr}.pdf`
}
