import { CreditCard, FileSpreadsheet, Shield } from 'lucide-react'
import type { ToolDefinition } from '../types/tool'
import { AreaLogoTool } from './area-logo/AreaLogoTool'
import { EmployeeCardsTool } from './employee-cards/EmployeeCardsTool'

export const TOOLS_REGISTRY: ToolDefinition[] = [
  {
    id: 'employee-cards',
    slug: 'dienstausweise',
    name: 'Dienstausweis-Generator',
    shortName: 'Dienstausweise',
    description:
      'Erstellen Sie 1 oder 2 CSG-Dienstausweise inklusive Passfoto-Zuschnitt und optionaler Bewacher-ID — exportierbar als druckfertiges 120 × 120 mm PDF (Vorder- oder Rückseite).',
    category: 'Ausweise & Druck',
    icon: CreditCard,
    status: 'active',
    component: EmployeeCardsTool,
  },
  {
    id: 'area-logo',
    slug: 'bereichslogos',
    name: 'Bereichslogo-Generator',
    shortName: 'Bereichslogos',
    description:
      'Gestalten Sie einheitliche CSG-Logos für einzelne Arbeitsbereiche mit dem CSG-Schild und automatischem Zeilenumbruch — direkter Download als transparentes PNG.',
    category: 'Design & Branding',
    icon: Shield,
    status: 'active',
    component: AreaLogoTool,
  },
  {
    id: 'future-documents',
    slug: 'vorlagen',
    name: 'Weitere CSG-Werkzeuge',
    shortName: 'Vorlagen',
    description:
      'Die Plattform ist modular aufgebaut — weitere interne Werkzeuge für Dokumentation, Bescheinigungen oder Einsatzunterlagen lassen sich nahtlos ergänzen.',
    category: 'Erweiterbar',
    icon: FileSpreadsheet,
    status: 'coming-soon',
  },
]
