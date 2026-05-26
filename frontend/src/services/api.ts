import type { DashboardSchema, WidgetConfigSchema } from '@/core/types'

export interface Dashboard {
  id: string
  name: string
  schema_json: DashboardSchema
  created_at: string
  updated_at: string
}

export interface BackendWidget {
  id: string
  name: string
  description: string
  code: string
  config_schema: WidgetConfigSchema
  default_props: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface BackendWidgetCreate {
  name: string
  description?: string
  code?: string
  config_schema?: WidgetConfigSchema
  default_props?: Record<string, unknown>
}

export interface BackendWidgetUpdate {
  name?: string
  description?: string
  code?: string
  config_schema?: WidgetConfigSchema
  default_props?: Record<string, unknown>
}

const BASE = '/api'

export const api = {
  async getDashboard(id: string): Promise<Dashboard> {
    const res = await fetch(`${BASE}/dashboards/${id}`)
    if (!res.ok) throw new Error(`GET /dashboards/${id} failed: ${res.status}`)
    return res.json() as Promise<Dashboard>
  },

  async createDashboard(name: string, schema: DashboardSchema): Promise<Dashboard> {
    const res = await fetch(`${BASE}/dashboards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, schema_json: schema }),
    })
    if (!res.ok) throw new Error(`POST /dashboards failed: ${res.status}`)
    return res.json() as Promise<Dashboard>
  },

  async updateDashboard(id: string, schema: DashboardSchema): Promise<Dashboard> {
    const res = await fetch(`${BASE}/dashboards/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ schema_json: schema }),
    })
    if (!res.ok) throw new Error(`PUT /dashboards/${id} failed: ${res.status}`)
    return res.json() as Promise<Dashboard>
  },

  async listWidgets(): Promise<BackendWidget[]> {
    const res = await fetch(`${BASE}/widgets`)
    if (!res.ok) throw new Error(`GET /widgets failed: ${res.status}`)
    return res.json() as Promise<BackendWidget[]>
  },

  async createWidget(body: BackendWidgetCreate): Promise<BackendWidget> {
    const res = await fetch(`${BASE}/widgets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`POST /widgets failed: ${res.status}`)
    return res.json() as Promise<BackendWidget>
  },

  async getWidget(id: string): Promise<BackendWidget> {
    const res = await fetch(`${BASE}/widgets/${id}`)
    if (!res.ok) throw new Error(`GET /widgets/${id} failed: ${res.status}`)
    return res.json() as Promise<BackendWidget>
  },

  async updateWidget(id: string, body: BackendWidgetUpdate): Promise<BackendWidget> {
    const res = await fetch(`${BASE}/widgets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`PUT /widgets/${id} failed: ${res.status}`)
    return res.json() as Promise<BackendWidget>
  },

  async deleteWidget(id: string): Promise<void> {
    const res = await fetch(`${BASE}/widgets/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(`DELETE /widgets/${id} failed: ${res.status}`)
  },
}
