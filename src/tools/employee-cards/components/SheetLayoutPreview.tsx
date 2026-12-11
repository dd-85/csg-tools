import { useEffect, useRef } from 'react'
import {
  CARD_HEIGHT_MM,
  CARD_SLOTS_MM,
  CARD_WIDTH_MM,
  SHEET_SIZE_MM,
} from '../constants'
import { renderCardToCanvas } from '../cardRenderer'
import type { CardSide, PrintCalibration } from '../types'
import type { ExportSlotItem } from '../pdfExporter'

interface SheetLayoutPreviewProps {
  items: ExportSlotItem[]
  side: CardSide
  calibration: PrintCalibration
  showGuides: boolean
}

export function SheetLayoutPreview({
  items,
  side,
  calibration,
  showGuides,
}: SheetLayoutPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    let cancelled = false
    const sheetCanvas = canvasRef.current
    if (!sheetCanvas) return

    async function drawSheet() {
      const sizePx = 1200 // 10 px per mm
      const pxPerMm = sizePx / SHEET_SIZE_MM
      if (!sheetCanvas) return
      if (sheetCanvas.width !== sizePx) sheetCanvas.width = sizePx
      if (sheetCanvas.height !== sizePx) sheetCanvas.height = sizePx

      const ctx = sheetCanvas.getContext('2d')
      if (!ctx) return

      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, sizePx, sizePx)

      // Draw optional alignment guide boxes for both tray slots (preview only)
      if (showGuides) {
        CARD_SLOTS_MM.forEach((slot, idx) => {
          const x = (slot.x + calibration.offsetXMm) * pxPerMm
          const y = (slot.y + calibration.offsetYMm) * pxPerMm
          const w = CARD_WIDTH_MM * pxPerMm
          const h = CARD_HEIGHT_MM * pxPerMm

          ctx.save()
          ctx.strokeStyle = '#94A3B8'
          ctx.lineWidth = 1.5
          ctx.setLineDash([8, 6])
          ctx.strokeRect(x, y, w, h)
          ctx.restore()

          const hasCard = items.some((it) => it.slotIndex === idx)
          if (!hasCard) {
            ctx.save()
            ctx.fillStyle = '#F8FAFC'
            ctx.fillRect(x, y, w, h)
            ctx.fillStyle = '#94A3B8'
            ctx.font = '500 22px Inter, system-ui, sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(
              `Slot ${idx + 1} (${idx === 0 ? 'Oben' : 'Unten'}) — Leer`,
              x + w / 2,
              y + h / 2,
            )
            ctx.restore()
          }
        })
      }

      const cardCanvas = document.createElement('canvas')
      for (const item of items) {
        await renderCardToCanvas(cardCanvas, item.card, side, {
          dpi: 254,
          showPlaceholders: true,
        })
        if (cancelled) return

        const slot = CARD_SLOTS_MM[item.slotIndex]
        const x = (slot.x + calibration.offsetXMm) * pxPerMm
        const y = (slot.y + calibration.offsetYMm) * pxPerMm
        const w = CARD_WIDTH_MM * pxPerMm
        const h = CARD_HEIGHT_MM * pxPerMm

        ctx.drawImage(cardCanvas, x, y, w, h)

        if (showGuides || calibration.showCutBorder) {
          ctx.save()
          ctx.strokeStyle = showGuides ? '#005208' : '#BDBDBD'
          ctx.lineWidth = showGuides ? 1.5 : 1
          ctx.strokeRect(x, y, w, h)
          ctx.restore()
        }
      }
    }

    drawSheet().catch((err) => {
      if (!cancelled) console.error('Fehler beim Rendern des Druckbogens:', err)
    })

    return () => {
      cancelled = true
    }
  }, [items, side, calibration, showGuides])

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <span>
          Druckbogen — Nur {side === 'front' ? 'Vorderseite' : 'Rückseite'}
        </span>
        <span>120 × 120 mm</span>
      </div>
      <div className="mx-auto max-w-[440px] rounded-lg border border-border bg-secondary/40 p-3 shadow-inner">
        <div className="overflow-hidden rounded border border-border bg-white shadow-sm">
          <canvas
            ref={canvasRef}
            className="block w-full h-auto"
            style={{ aspectRatio: '1 / 1' }}
            aria-label="120 mal 120 Millimeter Druckbogen Vorschau"
          />
        </div>
      </div>
    </div>
  )
}
