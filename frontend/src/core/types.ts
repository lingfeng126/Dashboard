import type { ReactNode } from 'react'

export interface LayoutItem {
  id: string
  x: number
  y: number
  w: number
  h: number
}

export interface DashboardSchema {
  layout: {
    type: 'grid'
    columns: number
    items: LayoutItem[]
  }
  components: Record<string, {
    type: string
    props: Record<string, unknown>
  }>
}

export type ConfigFieldType = 'string' | 'number' | 'boolean'

export interface ConfigField {
  type: ConfigFieldType
  label: string
  default?: unknown
}

export interface WidgetDefinition {
  type: string
  name: string
  render: (props: Record<string, unknown>) => ReactNode
  configSchema: Record<string, ConfigField>
  defaultProps: Record<string, unknown>
}
