export type CardSide = 'front' | 'back'
export type CardSlotIndex = 0 | 1
export type CardCountMode = '1' | '2'

export interface PhotoCrop {
  /** Zoom factor >= 1 (1 = cover-fit tightly) */
  zoom: number
  /** Horizontal pan normalized to [-1, 1] relative to max pan range */
  offsetX: number
  /** Vertical pan normalized to [-1, 1] relative to max pan range */
  offsetY: number
  /** Rotation in degrees */
  rotation: 0 | 90 | 180 | 270
}

export interface EmployeeCardData {
  id: string
  /** Fixed default "Wach- und Objektschutz", editable if needed */
  department: string
  /** Front: {{FUNCTION}} */
  functionTitle: string
  /** Front: Dienstausweis-Nr. (printed next to label) */
  dienstausweisNr: string
  /** Front: Toggle whether Bewacher-ID label & value are visible */
  showBewacherId: boolean
  /** Front: Bewacher-ID value (printed next to label when enabled) */
  bewacherId: string
  /** Front: Uploaded employee photo as Data URL */
  photoDataUrl: string | null
  /** Front: Photo filename for display */
  photoFileName: string | null
  /** Front: Crop/pan/zoom settings for 30x40mm (3:4) frame */
  photoCrop: PhotoCrop
  /** Back: {{NAME}} */
  name: string
  /** Back: Ausweis-Nr. (separate number printed below label) */
  backAusweisNr: string
}

export interface PrintCalibration {
  /** Horizontal print offset in mm */
  offsetXMm: number
  /** Vertical print offset in mm */
  offsetYMm: number
  /** Optional subtle hairline border around cards in exported PDF (default false) */
  showCutBorder: boolean
}

export function createEmptyCard(id: string): EmployeeCardData {
  return {
    id,
    department: 'Wach- und Objektschutz',
    functionTitle: '',
    dienstausweisNr: '',
    showBewacherId: false,
    bewacherId: '',
    photoDataUrl: null,
    photoFileName: null,
    photoCrop: {
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
    },
    name: '',
    backAusweisNr: '',
  }
}
