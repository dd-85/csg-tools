import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  Grid2x2,
  Info,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react'
import { CALIBRATION_STORAGE_KEY } from './constants'
import {
  createEmptyCard,
  type CardCountMode,
  type CardSide,
  type CardSlotIndex,
  type EmployeeCardData,
  type PrintCalibration,
} from './types'
import type { ExportSlotItem } from './pdfExporter'
import { CardEditorForm } from './components/CardEditorForm'
import { CardCanvasPreview } from './components/CardCanvasPreview'
import { SheetLayoutPreview } from './components/SheetLayoutPreview'

const DEFAULT_CALIBRATION: PrintCalibration = {
  offsetXMm: 0,
  offsetYMm: 0,
  showCutBorder: false,
}

function loadCalibration(): PrintCalibration {
  try {
    const raw = localStorage.getItem(CALIBRATION_STORAGE_KEY)
    if (!raw) return DEFAULT_CALIBRATION
    const parsed = JSON.parse(raw) as Partial<PrintCalibration>
    return {
      offsetXMm: typeof parsed.offsetXMm === 'number' ? parsed.offsetXMm : 0,
      offsetYMm: typeof parsed.offsetYMm === 'number' ? parsed.offsetYMm : 0,
      showCutBorder: Boolean(parsed.showCutBorder),
    }
  } catch {
    return DEFAULT_CALIBRATION
  }
}

function getCardWarnings(card: EmployeeCardData, slotLabel: string): string[] {
  const missing: string[] = []
  if (!card.functionTitle.trim()) missing.push('Funktion')
  if (!card.dienstausweisNr.trim()) missing.push('Dienstausweis-Nr.')
  if (card.showBewacherId && !card.bewacherId.trim()) missing.push('Bewacher-ID')
  if (!card.photoDataUrl) missing.push('Mitarbeiterfoto')
  if (!card.name.trim()) missing.push('Name (Rückseite)')
  if (!card.backAusweisNr.trim()) missing.push('Ausweis-Nr. (Rückseite)')
  return missing.length > 0 ? [`${slotLabel}: ${missing.join(', ')}`] : []
}

export function EmployeeCardsTool() {
  const [cardCount, setCardCount] = useState<CardCountMode>('1')
  const [singleSlot, setSingleSlot] = useState<CardSlotIndex>(0)
  const [activeEditTab, setActiveEditTab] = useState<CardSlotIndex>(0)

  const [cards, setCards] = useState<[EmployeeCardData, EmployeeCardData]>(() => [
    createEmptyCard('card-1'),
    createEmptyCard('card-2'),
  ])

  const [previewMode, setPreviewMode] = useState<'cards' | 'sheet'>('cards')
  const [sheetSide, setSheetSide] = useState<CardSide>('front')
  const [showSheetGuides, setShowSheetGuides] = useState(true)

  const [calibration, setCalibration] = useState<PrintCalibration>(loadCalibration)
  const [showCalibration, setShowCalibration] = useState(false)

  const [exportingSide, setExportingSide] = useState<CardSide | 'test' | null>(null)
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(CALIBRATION_STORAGE_KEY, JSON.stringify(calibration))
    } catch {
      // Ignore storage quota / private mode issues
    }
  }, [calibration])

  // Determine which slot(s) are currently active for editing and exporting
  const activeSlotIndex: CardSlotIndex =
    cardCount === '1' ? singleSlot : activeEditTab

  const activeItems: ExportSlotItem[] = useMemo(() => {
    if (cardCount === '1') {
      return [{ slotIndex: singleSlot, card: cards[singleSlot] }]
    }
    return [
      { slotIndex: 0, card: cards[0] },
      { slotIndex: 1, card: cards[1] },
    ]
  }, [cardCount, singleSlot, cards])

  const warnings = useMemo(() => {
    return activeItems.flatMap((item) =>
      getCardWarnings(
        item.card,
        item.slotIndex === 0 ? 'Karte 1 (Oben)' : 'Karte 2 (Unten)',
      ),
    )
  }, [activeItems])

  const updateCard = (index: CardSlotIndex, updated: EmployeeCardData) => {
    setCards((prev) =>
      index === 0 ? [updated, prev[1]] : [prev[0], updated],
    )
  }

  const handleExportPdf = async (side: CardSide) => {
    setExportingSide(side)
    setStatusMessage(null)
    try {
      const { buildExportFilename, generateCardLayoutPdf, triggerPdfDownload } =
        await import('./pdfExporter')
      const pdfBytes = await generateCardLayoutPdf(activeItems, side, calibration)
      const filename = buildExportFilename(activeItems, side)
      triggerPdfDownload(pdfBytes, filename)
      setStatusMessage({
        type: 'success',
        text: `${side === 'front' ? 'Vorderseite' : 'Rückseite'} wurde als 120 × 120 mm PDF heruntergeladen (${filename}).`,
      })
    } catch (err) {
      console.error('PDF-Export fehlgeschlagen:', err)
      setStatusMessage({
        type: 'error',
        text: 'Beim Erstellen der PDF-Datei ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.',
      })
    } finally {
      setExportingSide(null)
    }
  }

  const handleExportCalibrationTest = async () => {
    setExportingSide('test')
    setStatusMessage(null)
    try {
      const { generateCalibrationTestPdf, triggerPdfDownload } = await import(
        './pdfExporter'
      )
      const pdfBytes = await generateCalibrationTestPdf(calibration)
      triggerPdfDownload(pdfBytes, 'CSG_Drucktraeger_Kalibrierung_120x120mm.pdf')
      setStatusMessage({
        type: 'success',
        text: 'Kalibrierungsbogen (120 × 120 mm) wurde heruntergeladen.',
      })
    } catch (err) {
      console.error('Kalibrierungs-PDF fehlgeschlagen:', err)
      setStatusMessage({
        type: 'error',
        text: 'Kalibrierungsbogen konnte nicht erstellt werden.',
      })
    } finally {
      setExportingSide(null)
    }
  }

  const activeCard = cards[activeSlotIndex]

  return (
    <div className="flex flex-col flex-1">
      {/* Dark Slate Subpage Banner */}
      <section className="bg-slateDark text-white py-10 md:py-12">
        <div className="container">
          <div className="flex items-start sm:items-center gap-4">
            <div className="rounded-lg bg-white/10 p-3 text-white shrink-0">
              <CreditCard className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-heading text-2xl md:text-3xl lg:text-4xl font-bold text-white">
                Dienstausweis-Generator
              </h1>
              <p className="text-sm sm:text-base text-white/80 mt-1">
                Erstellen Sie 1 oder 2 CSG-Dienstausweise und exportieren Sie Vorder- oder
                Rückseite millimetergenau im 120 × 120 mm Drucklayout.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <section className="py-8 md:py-10 bg-secondary flex-1">
        <div className="container space-y-6">
          {/* Top Bar: Card Count & Slot Selector */}
          <div className="bg-white rounded-lg border border-border shadow-sm p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-foreground">
                Anzahl der Karten:
              </span>
              <div
                className="inline-flex rounded-md border border-border bg-secondary p-1"
                role="group"
                aria-label="Anzahl der Karten"
              >
                <button
                  type="button"
                  onClick={() => setCardCount('1')}
                  className={`h-9 px-4 rounded text-sm font-semibold transition-all ${
                    cardCount === '1'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-foreground hover:text-primary'
                  }`}
                >
                  1 Karte
                </button>
                <button
                  type="button"
                  onClick={() => setCardCount('2')}
                  className={`h-9 px-4 rounded text-sm font-semibold transition-all ${
                    cardCount === '2'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-foreground hover:text-primary'
                  }`}
                >
                  2 Karten
                </button>
              </div>
            </div>

            {/* Slot selection for 1 card OR active card tab switcher for 2 cards */}
            {cardCount === '1' ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-medium text-muted-foreground">
                  Position im Druckträger:
                </span>
                <div className="inline-flex rounded-md border border-border bg-secondary p-1">
                  <button
                    type="button"
                    onClick={() => setSingleSlot(0)}
                    className={`h-9 px-3.5 rounded text-sm font-medium transition-all ${
                      singleSlot === 0
                        ? 'bg-white text-primary shadow-sm font-semibold'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Karte 1 (Oben)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSingleSlot(1)}
                    className={`h-9 px-3.5 rounded text-sm font-medium transition-all ${
                      singleSlot === 1
                        ? 'bg-white text-primary shadow-sm font-semibold'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Karte 2 (Unten)
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground mr-1">
                  Bearbeiten:
                </span>
                {([0, 1] as const).map((idx) => {
                  const c = cards[idx]
                  const isSelected = activeEditTab === idx
                  const label =
                    c.name.trim() || (idx === 0 ? 'Karte 1 (Oben)' : 'Karte 2 (Unten)')
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveEditTab(idx)}
                      className={`h-10 px-4 rounded-md border text-sm font-semibold transition-all inline-flex items-center gap-2 ${
                        isSelected
                          ? 'border-primary bg-primary text-white shadow-sm'
                          : 'border-border bg-white text-foreground hover:border-primary/50 hover:text-primary'
                      }`}
                    >
                      <span>{idx === 0 ? '1.' : '2.'}</span>
                      <span className="max-w-[160px] truncate">{label}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* 2-Column Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Editor Form + Optional Print Calibration */}
            <div className="lg:col-span-6 space-y-6">
              <CardEditorForm
                card={activeCard}
                slotTitle={
                  activeSlotIndex === 0 ? 'Karte 1 (Oben)' : 'Karte 2 (Unten)'
                }
                onChange={(updated) => updateCard(activeSlotIndex, updated)}
                onReset={() =>
                  updateCard(
                    activeSlotIndex,
                    createEmptyCard(`card-${activeSlotIndex + 1}`),
                  )
                }
              />

              {/* Collapsible Printer Calibration */}
              <div className="bg-white rounded-lg border border-border shadow-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowCalibration((v) => !v)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-secondary/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                >
                  <div className="flex items-center gap-2.5">
                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      Druck-Kalibrierung (optional)
                    </span>
                    {(calibration.offsetXMm !== 0 || calibration.offsetYMm !== 0) && (
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        X: {calibration.offsetXMm > 0 ? '+' : ''}
                        {calibration.offsetXMm.toFixed(1)} mm · Y:{' '}
                        {calibration.offsetYMm > 0 ? '+' : ''}
                        {calibration.offsetYMm.toFixed(1)} mm
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {showCalibration ? 'Ausblenden' : 'Anpassen'}
                  </span>
                </button>

                {showCalibration && (
                  <div className="px-6 pb-6 pt-2 border-t border-border space-y-4">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Standardmäßig entsprechen die Positionen exakt der Druckvorlage
                      (120 × 120 mm). Falls Ihr Kartendrucker leicht versetzt druckt,
                      können Sie hier einen dauerhaften Korrekturversatz in Millimetern
                      hinterlegen.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="cal-x"
                          className="block text-xs font-medium text-foreground"
                        >
                          Horizontaler Versatz X (mm)
                        </label>
                        <input
                          id="cal-x"
                          type="number"
                          step={0.1}
                          min={-5}
                          max={5}
                          value={calibration.offsetXMm}
                          onChange={(e) =>
                            setCalibration((prev) => ({
                              ...prev,
                              offsetXMm: Number(e.target.value) || 0,
                            }))
                          }
                          className="csg-input"
                        />
                        <span className="text-[11px] text-muted-foreground">
                          Positiv = nach rechts · Negativ = nach links
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="cal-y"
                          className="block text-xs font-medium text-foreground"
                        >
                          Vertikaler Versatz Y (mm)
                        </label>
                        <input
                          id="cal-y"
                          type="number"
                          step={0.1}
                          min={-5}
                          max={5}
                          value={calibration.offsetYMm}
                          onChange={(e) =>
                            setCalibration((prev) => ({
                              ...prev,
                              offsetYMm: Number(e.target.value) || 0,
                            }))
                          }
                          className="csg-input"
                        />
                        <span className="text-[11px] text-muted-foreground">
                          Positiv = nach unten · Negativ = nach oben
                        </span>
                      </div>
                    </div>

                    <label className="flex items-center gap-2.5 text-xs text-foreground cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={calibration.showCutBorder}
                        onChange={(e) =>
                          setCalibration((prev) => ({
                            ...prev,
                            showCutBorder: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded-sm accent-[#005208]"
                      />
                      Feine graue Kartenumrandung im PDF mitdrucken (z. B. für Papier-Testdruck)
                    </label>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleExportCalibrationTest}
                        disabled={exportingSide !== null}
                        className="csg-btn-subtle h-10 text-xs"
                      >
                        {exportingSide === 'test' ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                        Ausrichtungs-Testbogen (PDF)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalibration(DEFAULT_CALIBRATION)}
                        className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                      >
                        Auf 0,0 mm zurücksetzen
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Live Previews & PDF Export */}
            <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-24">
              {/* Preview Panel */}
              <div className="bg-white rounded-lg border border-border shadow-elegant p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    Live-Vorschau
                  </h2>

                  <div className="inline-flex rounded-md border border-border bg-secondary p-1">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('cards')}
                      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded text-xs font-semibold transition-all ${
                        previewMode === 'cards'
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-foreground hover:text-primary'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Einzelkarte
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('sheet')}
                      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded text-xs font-semibold transition-all ${
                        previewMode === 'sheet'
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-foreground hover:text-primary'
                      }`}
                    >
                      <Grid2x2 className="h-3.5 w-3.5" />
                      Druckbogen (120×120)
                    </button>
                  </div>
                </div>

                {previewMode === 'cards' ? (
                  <div className="space-y-5">
                    <CardCanvasPreview
                      card={activeCard}
                      side="front"
                      label={`Vorderseite — ${
                        activeSlotIndex === 0 ? 'Karte 1 (Oben)' : 'Karte 2 (Unten)'
                      }`}
                    />
                    <CardCanvasPreview
                      card={activeCard}
                      side="back"
                      label={`Rückseite — ${
                        activeSlotIndex === 0 ? 'Karte 1 (Oben)' : 'Karte 2 (Unten)'
                      }`}
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex rounded-md border border-border bg-secondary p-1">
                        <button
                          type="button"
                          onClick={() => setSheetSide('front')}
                          className={`h-8 px-3 rounded text-xs font-semibold transition-all ${
                            sheetSide === 'front'
                              ? 'bg-white text-primary shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          Nur Vorderseite
                        </button>
                        <button
                          type="button"
                          onClick={() => setSheetSide('back')}
                          className={`h-8 px-3 rounded text-xs font-semibold transition-all ${
                            sheetSide === 'back'
                              ? 'bg-white text-primary shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          Nur Rückseite
                        </button>
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={showSheetGuides}
                          onChange={(e) => setShowSheetGuides(e.target.checked)}
                          className="h-4 w-4 rounded-sm accent-[#005208]"
                        />
                        Hilfslinien (nur Vorschau)
                      </label>
                    </div>

                    <SheetLayoutPreview
                      items={activeItems}
                      side={sheetSide}
                      calibration={calibration}
                      showGuides={showSheetGuides}
                    />
                  </div>
                )}
              </div>

              {/* PDF Export Box */}
              <div className="bg-white rounded-lg border border-border shadow-elegant p-6 space-y-4">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    PDF für Druck exportieren
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Exportiert {activeItems.length === 1 ? '1 Karte' : '2 Karten'} in
                    600 DPI exakt ausgerichtet im <strong>120 × 120 mm</strong> Layout —
                    entweder nur Vorderseite oder nur Rückseite.
                  </p>
                </div>

                {warnings.length > 0 && (
                  <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold">Noch unvollständige Felder:</p>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {warnings.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleExportPdf('front')}
                    disabled={exportingSide !== null}
                    className="csg-btn-primary w-full h-12"
                  >
                    {exportingSide === 'front' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Vorderseite (PDF)
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportPdf('back')}
                    disabled={exportingSide !== null}
                    className="csg-btn-outline w-full h-12"
                  >
                    {exportingSide === 'back' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Rückseite (PDF)
                  </button>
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

                <div className="rounded-md bg-secondary/70 border border-border p-3 text-xs text-muted-foreground flex items-start gap-2.5">
                  <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong className="text-foreground">Druckhinweis:</strong> Im
                    Druckdialog bitte <em>„Tatsächliche Größe“ (100 %)</em> und das
                    Format <em>120 × 120 mm</em> wählen. Für den Rückseitendruck die
                    Karten einfach an derselben Position im Druckträger wenden.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
