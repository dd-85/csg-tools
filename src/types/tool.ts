import type { ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'

export interface ToolDefinition {
  id: string
  slug: string
  name: string
  shortName: string
  description: string
  category: string
  icon: LucideIcon
  status: 'active' | 'coming-soon'
  component?: ComponentType
}
