import { useState } from 'react'
import { ChevronDown, ChevronUp, CreditCard, RotateCcw, User } from 'lucide-react'
import type { EmployeeCardData } from '../types'
import { PhotoUploadCropper } from './PhotoUploadCropper'

interface CardEditorFormProps {
  card: EmployeeCardData
  slotTitle: string
  onChange: (updated: EmployeeCardData) => void
  onReset: () => void
}

export function CardEditorForm({
  card,
  slotTitle,
  onChange,
  onReset,
}: CardEditorFormProps) {
  const [showDepartmentEdit, setShowDepartmentEdit] = useState(false)

  const update = <K extends keyof EmployeeCardData>(
    key: K,
    value: EmployeeCardData[K],
  ) => {
    onChange({ ...card, [key]: value })
  }

  return (
    <div className="bg-white rounded-lg border border-border shadow-elegant p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-full bg-primary/10 p-2 text-primary">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-foreground">
              {slotTitle}
            </h2>
            <p className="text-xs text-muted-foreground">
              Eingaben werden sofort in der Vorschau übernommen
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border text-xs font-medium text-muted-foreground hover:text-destructive hover:border-destructive/40 hover:bg-destructive/5 transition-colors"
          title="Alle Felder dieser Karte leeren"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Leeren
        </button>
      </div>

      {/* SECTION 1: FRONT */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
            Vorderseite
          </h3>
          <button
            type="button"
            onClick={() => setShowDepartmentEdit((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Überschrift anpassen
            {showDepartmentEdit ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {showDepartmentEdit && (
          <div className="space-y-1.5 rounded-md bg-secondary/50 p-3 border border-border">
            <label
              htmlFor={`${card.id}-department`}
              className="block text-xs font-medium text-foreground"
            >
              Bereich / Überschrift (Standard: „Wach- und Objektschutz“)
            </label>
            <input
              id={`${card.id}-department`}
              type="text"
              value={card.department}
              onChange={(e) => update('department', e.target.value)}
              placeholder="Wach- und Objektschutz"
              className="csg-input"
            />
          </div>
        )}

        {/* Function */}
        <div className="space-y-2">
          <label
            htmlFor={`${card.id}-function`}
            className="block text-sm font-medium text-foreground"
          >
            Funktion <span className="text-destructive">*</span>
          </label>
          <input
            id={`${card.id}-function`}
            type="text"
            value={card.functionTitle}
            onChange={(e) => update('functionTitle', e.target.value)}
            placeholder="z. B. Sicherheitsmitarbeiter, Objektleiter, Empfangsdienst"
            className="csg-input"
          />
        </div>

        {/* Dienstausweis-Nr. */}
        <div className="space-y-2">
          <label
            htmlFor={`${card.id}-dienstausweis`}
            className="block text-sm font-medium text-foreground"
          >
            Dienstausweis-Nr. <span className="text-destructive">*</span>
          </label>
          <input
            id={`${card.id}-dienstausweis`}
            type="text"
            value={card.dienstausweisNr}
            onChange={(e) => update('dienstausweisNr', e.target.value)}
            placeholder="z. B. 2026-042"
            className="csg-input"
          />
        </div>

        {/* Optional Bewacher-ID Checkbox + Conditional Input */}
        <div className="rounded-lg border border-border bg-secondary/35 p-4 space-y-3">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={card.showBewacherId}
              onChange={(e) => update('showBewacherId', e.target.checked)}
              className="mt-0.5 h-5 w-5 rounded-sm border-primary accent-[#005208] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            />
            <div>
              <span className="block text-sm font-semibold text-foreground">
                Bewacher-ID auf Ausweis anzeigen
              </span>
              <span className="block text-xs text-muted-foreground mt-0.5">
                Wenn nicht angehakt, wird das Feld „Bewacher-ID:“ auf der Vorderseite
                vollständig ausgeblendet.
              </span>
            </div>
          </label>

          {card.showBewacherId && (
            <div className="space-y-2 pt-1">
              <label
                htmlFor={`${card.id}-bewacher-id`}
                className="block text-sm font-medium text-foreground"
              >
                Bewacher-ID <span className="text-destructive">*</span>
              </label>
              <input
                id={`${card.id}-bewacher-id`}
                type="text"
                value={card.bewacherId}
                onChange={(e) => update('bewacherId', e.target.value)}
                placeholder="z. B. 1234567890"
                className="csg-input"
              />
            </div>
          )}
        </div>

        {/* Photo Upload & Cropper */}
        <div className="space-y-2">
          <span className="block text-sm font-medium text-foreground">
            Mitarbeiterfoto <span className="text-destructive">*</span>
          </span>
          <PhotoUploadCropper
            photoDataUrl={card.photoDataUrl}
            photoFileName={card.photoFileName}
            photoCrop={card.photoCrop}
            onPhotoChange={(dataUrl, fileName) =>
              onChange({
                ...card,
                photoDataUrl: dataUrl,
                photoFileName: fileName,
                photoCrop: {
                  zoom: 1,
                  offsetX: 0,
                  offsetY: 0,
                  rotation: 0,
                },
              })
            }
            onCropChange={(crop) => update('photoCrop', crop)}
          />
        </div>
      </div>

      {/* SECTION 2: BACK */}
      <div className="border-t border-border pt-6 space-y-4">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
            Rückseite
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label
              htmlFor={`${card.id}-name`}
              className="block text-sm font-medium text-foreground"
            >
              Vor- und Nachname <span className="text-destructive">*</span>
            </label>
            <input
              id={`${card.id}-name`}
              type="text"
              value={card.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="z. B. Max Mustermann"
              className="csg-input"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor={`${card.id}-back-ausweis`}
              className="block text-sm font-medium text-foreground"
            >
              Ausweis-Nr. (Rückseite) <span className="text-destructive">*</span>
            </label>
            <input
              id={`${card.id}-back-ausweis`}
              type="text"
              value={card.backAusweisNr}
              onChange={(e) => update('backAusweisNr', e.target.value)}
              placeholder="z. B. A-10482"
              className="csg-input"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
