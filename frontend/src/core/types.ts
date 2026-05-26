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

// ── JSON Schema subset for widget config ─────────────────────────────────────

export interface JSONSchemaProperty {
  type: 'string' | 'number' | 'integer' | 'boolean'
  title: string
  description?: string
  enum?: string[]
  default?: unknown
  minimum?: number
  maximum?: number
  /** Render as multiline textarea (string fields only) */
  multiline?: boolean
}

export interface WidgetConfigSchema {
  type: 'object'
  properties: Record<string, JSONSchemaProperty>
  required?: string[]
}

export interface WidgetDefinition {
  type: string
  name: string
  render: (props: Record<string, unknown>) => ReactNode
  configSchema: WidgetConfigSchema
  defaultProps: Record<string, unknown>
}

// ── Iframe sandbox postMessage protocol ──────────────────────────────────────

/** Messages sent from the host (React app) to the iframe */
export type HostMessage =
  | { type: 'load'; code: string }
  | { type: 'mount'; props: Record<string, unknown> }
  | { type: 'update'; props: Record<string, unknown> }
  | { type: 'unmount' }

/** Messages sent from the iframe back to the host */
export type WidgetMessage =
  | { type: 'init' }   // iframe script loaded, listener ready — host should send 'load'
  | { type: 'ready' }  // code evaluated successfully — host should send 'mount'
  | { type: 'event'; payload: unknown }
  | { type: 'error'; message: string }
