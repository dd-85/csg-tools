import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
  Shield,
} from 'lucide-react'
import {
  EXPORT_SHIELD_HEIGHT_PX,
  exportAreaLogoPng,
  renderAreaLogoToCanvas,
  type RenderedLogoMetrics,
} from './logoRenderer'

type PreviewBackdrop = 'checker' | 'white' | 'dark'

const EXAMPLE_AREAS = [
  'Facility Management',
  'Security',
  'Wachdienst',
  'Schließdienst',
  'Wach- und Objektschutz',
] as const

const CHECKERBOARD_STYLE: React.CSSProperties = {
  backgroundColor: '#f8faf8',
  backgroundImage:
    'linear-gradient(45deg, #e5ece6 25%, transparent 25%), linear-gradient(-45deg, #e5ece6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5ece6 75%), linear-gradient(-45deg, transparent 75%, #e5ece6 75%)',
  backgroundSize: '20px 20px',
  backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
}

export function AreaLogoTool() {
  const [workingArea, setWorkingArea] = useState<string>('Facility Management')
  const [autoWrap, setAutoWrap] = useState<boolean>(true)
  const [backdrop, setBackdrop] = useState<PreviewBackdrop>('checker')

  const [metrics, setMetrics] = useState<RenderedLogoMetrics | null>(null)
  const [renderError, setRenderError] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState<boolean>(false)
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const hasText = workingArea.trim().length > 0
  const hasManualLineBreak = workingArea.includes('\n')

  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!canvas) return

    renderAreaLogoToCanvas(canvas, workingArea, {
      shieldHeightPx: EXPORT_SHIELD_HEIGHT_PX,
      autoWrap,
    })
      .then((result) => {
        if (!cancelled) {
          setMetrics(result)
          setRenderError(null)
        }
      })
      .catch((err) => {
        console.error('Bereichslogo-Vorschau fehlgeschlagen:', err)
        if (!cancelled) {
          setRenderError('Das CSG-Schild-Logo konnte nicht geladen werden.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [workingArea, autoWrap])

  const handleDownloadPng = async () => {
    if (!hasText) return
    setIsExporting(true)
    setStatusMessage(null)
    try {
      const { filename, width, height } = await exportAreaLogoPng(workingArea, {
        shieldHeightPx: EXPORT_SHIELD_HEIGHT_PX,
        autoWrap,
      })
      setStatusMessage({
        type: 'success',
        text: `PNG erfolgreich heruntergeladen: ${filename} (${width} × ${height} px, transparenter Hintergrund).`,
      })
    } catch (err) {
      console.error('PNG-Export fehlgeschlagen:', err)
      setStatusMessage({
        type: 'error',
        text: 'Die PNG-Datei konnte nicht erstellt werden. Bitte versuchen Sie es erneut.',
      })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Dark Slate Subpage Banner */}
      <section className="bg-slateDark text-white py-10 md:py-12">
        <div className="container">
          <div className="flex items-start sm:items-center gap-4">
            <div className="rounded-lg bg-white/10 p-3 text-white shrink-0">
              <Shield className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-heading text-2xl md:text-3xl lg:text-4xl font-bold text-white">
                Bereichslogo-Generator
              </h1>
              <p className="text-sm sm:text-base text-white/80 mt-1">
                Erstellen Sie einheitliche CSG-Arbeitsbereichslogos mit dem CSG-Schild und
                laden Sie das Ergebnis direkt als transparentes PNG herunter.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <section className="py-8 md:py-10 bg-secondary flex-1">
        <div className="container max-w-4xl space-y-6">
          {/* Input Card */}
          <div className="bg-white rounded-lg border border-border shadow-elegant p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="working-area-input"
                  className="block font-heading text-lg font-semibold text-foreground"
                >
                  Arbeitsbereich eingeben
                </label>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Wird automatisch in CSG-Versalien gesetzt. Lange Bezeichnungen erhalten
                  automatisch einen Zeilenumbruch (oder manuell per{' '}
                  <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                    Enter
                  </kbd>
                  ).
                </p>
              </div>
              {hasText && (
                <button
                  type="button"
                  onClick={() => {
                    setWorkingArea('')
                    setStatusMessage(null)
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors shrink-0"
                  title="Eingabe leeren"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Leeren
                </button>
              )}
            </div>

            <textarea
              id="working-area-input"
              rows={2}
              value={workingArea}
              onChange={(e) => {
                setWorkingArea(e.target.value)
                setStatusMessage(null)
              }}
              placeholder="z. B. Facility Management, Security, Wachdienst …"
              className="w-full rounded-md border border-input bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 resize-none"
            />

            {/* Quick Example Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground mr-1">
                Beispiele:
              </span>
              {EXAMPLE_AREAS.map((example) => {
                const isSelected =
                  workingArea.trim().toLowerCase() === example.toLowerCase()
                return (
                  <button
                    key={example}
                    type="button"
                    onClick={() => {
                      setWorkingArea(example)
                      setStatusMessage(null)
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                      isSelected
                        ? 'border-primary bg-primary text-white'
                        : 'border-border bg-secondary/60 text-foreground hover:border-primary/50 hover:bg-primary/10 hover:text-primary'
                    }`}
                  >
                    {example}
                  </button>
                )
              })}
            </div>

            {/* Auto line-break toggle */}
            <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm text-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoWrap}
                  onChange={(e) => setAutoWrap(e.target.checked)}
                  className="h-4 w-4 rounded-sm accent-[#005208]"
                />
                <span>
                  Automatischer Zeilenumbruch bei langen Namen
                  {hasManualLineBreak && (
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      (manueller Umbruch aktiv)
                    </span>
                  )}
                </span>
              </label>
            </div>
          </div>

          {/* Preview & Download Card */}
          <div className="bg-white rounded-lg border border-border shadow-elegant p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Live-Vorschau
                </h2>
                {metrics && hasText && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {metrics.width} × {metrics.height} px ·{' '}
                    {metrics.lines.length === 1
                      ? '1 Zeile'
                      : `${metrics.lines.length} Zeilen`}{' '}
                    · Transparenter Hintergrund
                  </p>
                )}
              </div>

              {/* Preview Backdrop Switcher (preview only) */}
              <div
                className="inline-flex rounded-md border border-border bg-secondary p-1"
                role="group"
                aria-label="Vorschau-Hintergrund"
              >
                {(
                  [
                    { id: 'checker', label: 'Transparent' },
                    { id: 'white', label: 'Weiß' },
                    { id: 'dark', label: 'Dunkel' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBackdrop(opt.id)}
                    className={`h-8 px-3 rounded text-xs font-semibold transition-all ${
                      backdrop === opt.id
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-foreground hover:text-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas Preview Frame */}
            <div
              className={`rounded-lg border border-border min-h-[180px] sm:min-h-[220px] p-6 sm:p-10 flex flex-col items-center justify-center gap-4 transition-colors ${
                backdrop === 'white'
                  ? 'bg-white'
                  : backdrop === 'dark'
                    ? 'bg-slateDark'
                    : ''
              }`}
              style={backdrop === 'checker' ? CHECKERBOARD_STYLE : undefined}
            >
              {renderError ? (
                <div className="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{renderError}</span>
                </div>
              ) : (
                <>
                  <canvas
                    ref={canvasRef}
                    aria-label={
                      hasText
                        ? `Vorschau CSG Logo ${workingArea}`
                        : 'Vorschau CSG Schild'
                    }
                    className="max-w-full max-h-[160px] sm:max-h-[190px] w-auto h-auto object-contain"
                  />
                  {!hasText && (
                    <p
                      className={`text-xs font-medium ${
                        backdrop === 'dark' ? 'text-white/70' : 'text-muted-foreground'
                      }`}
                    >
                      Geben Sie oben einen Arbeitsbereich ein, um die Vorschau zu
                      erstellen.
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Download Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!hasText || isExporting || Boolean(renderError)}
                className="csg-btn-primary h-12 px-8 w-full sm:w-auto"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Als PNG herunterladen
              </button>

              <p className="text-xs text-muted-foreground">
                Exportiert das Logo verlustfrei als{' '}
                <strong className="text-foreground">transparentes PNG</strong> (ohne
                Hintergrund).
              </p>
            </div>

            {statusMessage && (
              <div
                className={`rounded-md p-3 text-xs flex items-start gap-2 ${
                  statusMessage.type === 'success'
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'bg-destructive/10 text-destructive border border-destructive/20'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
