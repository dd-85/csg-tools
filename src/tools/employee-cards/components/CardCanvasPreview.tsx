import { useEffect, useRef } from 'react'
import { renderCardToCanvas } from '../cardRenderer'
import type { CardSide, EmployeeCardData } from '../types'

interface CardCanvasPreviewProps {
  card: EmployeeCardData
  side: CardSide
  label?: string
  showPlaceholders?: boolean
  dpi?: number
}

export function CardCanvasPreview({
  card,
  side,
  label,
  showPlaceholders = true,
  dpi = 300,
}: CardCanvasPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!canvas) return

    renderCardToCanvas(canvas, card, side, { dpi, showPlaceholders }).catch((err) => {
      if (!cancelled) {
        console.error('Fehler beim Rendern der Kartenvorschau:', err)
      }
    })

    return () => {
      cancelled = true
    }
  }, [card, side, dpi, showPlaceholders])

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <span>{label}</span>
          <span>85,6 × 54,0 mm</span>
        </div>
      )}
      <div className="relative w-full overflow-hidden rounded-lg border border-border bg-white shadow-md">
        <canvas
          ref={canvasRef}
          className="block w-full h-auto"
          style={{ aspectRatio: '85.6 / 54' }}
          aria-label={label ?? (side === 'front' ? 'Karten-Vorderseite' : 'Karten-Rückseite')}
        />
      </div>
    </div>
  )
}
