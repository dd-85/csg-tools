/**
 * Exact millimeter geometry measured directly from:
 * - Card_Layout.jpg (2835×2835 px @ 600 DPI = 120×120 mm)
 * - Card_Template_Front.jpg & Card_Template_Back.jpg (1012×638 px @ 300 DPI = 85.6×54.0 mm CR80)
 */

export const SHEET_SIZE_MM = 120.0
export const CARD_WIDTH_MM = 85.6
export const CARD_HEIGHT_MM = 54.0

export interface SlotPositionMm {
  label: string
  x: number
  y: number
}

export const CARD_SLOTS_MM: readonly [SlotPositionMm, SlotPositionMm] = [
  { label: 'Karte 1 (Oben)', x: 17.46, y: 3.79 },
  { label: 'Karte 2 (Unten)', x: 17.46, y: 63.85 },
] as const

export const CARD_BRAND_COLORS = {
  green: '#005208',
  black: '#000000',
  white: '#FFFFFF',
  photoBorder: '#A3A3A3',
  placeholderBg: '#F7FAF7',
  placeholderText: '#626D84',
} as const

export const PHOTO_FRAME_MM = {
  x: 53.0,
  y: 2.0,
  width: 30.0,
  height: 40.0,
} as const

export const LOGO_FULL_MM = {
  x: 2.0,
  y: 2.0,
  width: 48.6,
  height: 12.85,
} as const

export const WATERMARK_SHIELD_MM = {
  x: 40.6,
  y: 3.2,
  width: 41.8,
  height: 48.3,
  opacity: 0.2,
} as const

export const COMPANY_FOOTER_LINES = [
  { text: 'CSG GmbH', bold: true },
  { text: 'Grether-Jürgens-Ring 73, 38446 Wolfsburg', bold: false },
  { text: 'Telefon: 05363/9985333', bold: false },
  { text: 'E-Mail: info@csg-24.de', bold: false },
] as const

export const CALIBRATION_STORAGE_KEY = 'csg-tools.employee-cards.calibration.v1'
