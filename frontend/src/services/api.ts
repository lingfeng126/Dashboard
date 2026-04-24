import type { DashboardSchema } from '@/core/types'

export interface Dashboard {
  id: string
  name: string
  schema_json: DashboardSchema
  created_at: string
  updated_at: string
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
}
