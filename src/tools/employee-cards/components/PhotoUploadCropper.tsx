import { useRef, useState, type ChangeEvent, type DragEvent, type PointerEvent } from 'react'
import { Move, RotateCw, Trash2, Upload, ZoomIn } from 'lucide-react'
import type { PhotoCrop } from '../types'

interface PhotoUploadCropperProps {
  photoDataUrl: string | null
  photoFileName: string | null
  photoCrop: PhotoCrop
  onPhotoChange: (dataUrl: string | null, fileName: string | null) => void
  onCropChange: (crop: PhotoCrop) => void
}

const DEFAULT_CROP: PhotoCrop = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
}

export function PhotoUploadCropper({
  photoDataUrl,
  photoFileName,
  photoCrop,
  onPhotoChange,
  onCropChange,
}: PhotoUploadCropperProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const frameRef = useRef<HTMLDivElement | null>(null)
  const [isDraggingFile, setIsDraggingFile] = useState(false)
  const [imgNatural, setImgNatural] = useState<{ w: number; h: number } | null>(null)
  const dragStateRef = useRef<{
    startX: number
    startY: number
    origOffsetX: number
    origOffsetY: number
  } | null>(null)

  const readFile = (file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onPhotoChange(reader.result, file.name)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) readFile(file)
    e.target.value = ''
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDraggingFile(false)
    const file = e.dataTransfer.files?.[0]
    if (file) readFile(file)
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!photoDataUrl) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: photoCrop.offsetX,
      origOffsetY: photoCrop.offsetY,
    }
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    const frame = frameRef.current
    if (!drag || !frame) return

    const rect = frame.getBoundingClientRect()
    const dx = (e.clientX - drag.startX) / (rect.width * 0.45)
    const dy = (e.clientY - drag.startY) / (rect.height * 0.45)

    onCropChange({
      ...photoCrop,
      offsetX: Math.max(-1, Math.min(1, drag.origOffsetX + dx)),
      offsetY: Math.max(-1, Math.min(1, drag.origOffsetY + dy)),
    })
  }

  const handlePointerUp = () => {
    dragStateRef.current = null
  }

  const handleRotate = () => {
    const nextRotation = ((photoCrop.rotation + 90) % 360) as 0 | 90 | 180 | 270
    onCropChange({
      ...photoCrop,
      rotation: nextRotation,
      offsetX: 0,
      offsetY: 0,
    })
  }

  // Compute CSS preview transform matching drawCroppedPhoto in cardRenderer.ts
  const getPreviewImageStyle = () => {
    if (!imgNatural || !frameRef.current) {
      return {
        transform: `scale(${photoCrop.zoom}) rotate(${photoCrop.rotation}deg)`,
      }
    }
    const frameW = 150
    const frameH = 200
    const isRot90 = photoCrop.rotation === 90 || photoCrop.rotation === 270
    const effW = isRot90 ? imgNatural.h : imgNatural.w
    const effH = isRot90 ? imgNatural.w : imgNatural.h
    const coverScale = Math.max(frameW / effW, frameH / effH)
    const scale = coverScale * Math.max(1, photoCrop.zoom)
    const drawnW = effW * scale
    const drawnH = effH * scale
    const maxPanX = Math.max(0, (drawnW - frameW) / 2)
    const maxPanY = Math.max(0, (drawnH - frameH) / 2)
    const tx = photoCrop.offsetX * maxPanX
    const ty = photoCrop.offsetY * maxPanY

    return {
      width: `${imgNatural.w * scale}px`,
      height: `${imgNatural.h * scale}px`,
      maxWidth: 'none',
      transform: `translate(${tx}px, ${ty}px) rotate(${photoCrop.rotation}deg)`,
    }
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileInput}
        className="hidden"
      />

      {!photoDataUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDraggingFile(true)
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
            isDraggingFile
              ? 'border-primary bg-primary/10'
              : 'border-border bg-secondary/40 hover:border-primary/60 hover:bg-primary/5'
          }`}
        >
          <div className="rounded-full bg-primary/10 p-3 text-primary">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Mitarbeiterfoto hochladen oder hierher ziehen
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              JPG, PNG oder WebP · Automatischer 3:4 Passbild-Zuschnitt (30 × 40 mm)
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-secondary/30 p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
            {/* Interactive 3:4 Drag Frame */}
            <div className="shrink-0 space-y-1.5">
              <div
                ref={frameRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative w-[150px] h-[200px] overflow-hidden rounded border-2 border-primary/50 bg-white cursor-grab active:cursor-grabbing select-none touch-none flex items-center justify-center shadow-sm"
                title="Foto verschieben zum Ausrichten"
              >
                <img
                  src={photoDataUrl}
                  alt="Mitarbeiterfoto Zuschnitt"
                  draggable={false}
                  onLoad={(e) =>
                    setImgNatural({
                      w: e.currentTarget.naturalWidth,
                      h: e.currentTarget.naturalHeight,
                    })
                  }
                  style={getPreviewImageStyle()}
                  className="pointer-events-none select-none"
                />
                {/* Subtle rule-of-thirds / face guide */}
                <div className="pointer-events-none absolute inset-0 border border-white/40">
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/30" />
                  <div className="absolute top-1/3 left-0 right-0 h-px bg-white/30" />
                </div>
              </div>
              <p className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
                <Move className="h-3 w-3" />
                Zum Ausrichten ziehen
              </p>
            </div>

            {/* Crop Controls */}
            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-xs font-medium text-foreground truncate"
                  title={photoFileName ?? undefined}
                >
                  {photoFileName || 'Hochgeladenes Foto'}
                </span>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="text-xs font-semibold text-primary hover:underline shrink-0"
                >
                  Foto ersetzen
                </button>
              </div>

              {/* Zoom Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <ZoomIn className="h-3.5 w-3.5" />
                    Zoom
                  </span>
                  <span className="font-mono text-foreground">
                    {Math.round(photoCrop.zoom * 100)} %
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.02}
                  value={photoCrop.zoom}
                  onChange={(e) =>
                    onCropChange({ ...photoCrop, zoom: parseFloat(e.target.value) })
                  }
                  className="w-full accent-[#005208] cursor-pointer"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleRotate}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border bg-white text-xs font-medium text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  90° drehen
                </button>
                <button
                  type="button"
                  onClick={() => onCropChange(DEFAULT_CROP)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border bg-white text-xs font-medium text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                >
                  Zurücksetzen
                </button>
                <button
                  type="button"
                  onClick={() => onPhotoChange(null, null)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-destructive/30 bg-white text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Entfernen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
