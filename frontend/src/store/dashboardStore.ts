import { create } from 'zustand'
import type { DashboardSchema, LayoutItem } from '@/core/types'
import { registry } from '@/core/registry'

const SEED_SCHEMA: DashboardSchema = {
  layout: {
    type: 'grid',
    columns: 12,
    items: [
      { id: 'w1', x: 0, y: 0, w: 6, h: 3 },
      { id: 'w2', x: 6, y: 0, w: 6, h: 3 },
    ],
  },
  components: {
    w1: {
      type: 'text',
      props: {
        title: 'Welcome',
        content: 'This is your first dashboard. Click a widget to configure it.',
      },
    },
    w2: {
      type: 'metric',
      props: { label: 'Revenue', value: 42000, unit: '$' },
    },
  },
}

interface DashboardState {
  schema: DashboardSchema
  mode: 'edit' | 'view'
  selectedWidgetId: string | null
  dashboardId: string | null
  isDirty: boolean
  draggingWidgetType: string | null
  /** Runtime-only: last event payload fired by each widget, keyed by widget id */
  widgetOutputs: Record<string, unknown>
}

interface DashboardActions {
  addWidget: (type: string, item?: Partial<LayoutItem>) => void
  removeWidget: (id: string) => void
  updateLayout: (items: LayoutItem[]) => void
  updateProps: (id: string, props: Record<string, unknown>) => void
  selectWidget: (id: string | null) => void
  setMode: (mode: 'edit' | 'view') => void
  setSchema: (schema: DashboardSchema) => void
  setDashboardId: (id: string) => void
  markClean: () => void
  setDraggingWidgetType: (type: string | null) => void
  setWidgetOutput: (widgetId: string, payload: unknown) => void
}

let nextWidgetCounter = 3

function generateId(): string {
  return `w${nextWidgetCounter++}`
}

function findNextPosition(items: LayoutItem[]): { x: number; y: number } {
  if (items.length === 0) return { x: 0, y: 0 }
  const maxY = Math.max(...items.map((i) => i.y + i.h))
  return { x: 0, y: maxY }
}

export const useDashboardStore = create<DashboardState & DashboardActions>((set) => ({
  schema: SEED_SCHEMA,
  mode: 'view',
  selectedWidgetId: null,
  dashboardId: null,
  isDirty: false,
  draggingWidgetType: null,
  widgetOutputs: {},

  addWidget: (type, itemOverrides = {}) => {
    const def = registry.get(type)
    if (!def) return
    const id = generateId()
    set((state) => {
      const { x, y } = findNextPosition(state.schema.layout.items)
      const newItem: LayoutItem = { id, x, y, w: 6, h: 3, ...itemOverrides }
      return {
        isDirty: true,
        schema: {
          ...state.schema,
          layout: {
            ...state.schema.layout,
            items: [...state.schema.layout.items, newItem],
          },
          components: {
            ...state.schema.components,
            [id]: { type, props: { ...def.defaultProps } },
          },
        },
      }
    })
  },

  removeWidget: (id) =>
    set((state) => ({
      isDirty: true,
      selectedWidgetId: state.selectedWidgetId === id ? null : state.selectedWidgetId,
      schema: {
        ...state.schema,
        layout: {
          ...state.schema.layout,
          items: state.schema.layout.items.filter((i) => i.id !== id),
        },
        components: Object.fromEntries(
          Object.entries(state.schema.components).filter(([k]) => k !== id),
        ),
      },
    })),

  updateLayout: (items) =>
    set((state) => ({
      isDirty: true,
      schema: {
        ...state.schema,
        layout: { ...state.schema.layout, items },
      },
    })),

  updateProps: (id, props) =>
    set((state) => ({
      isDirty: true,
      schema: {
        ...state.schema,
        components: {
          ...state.schema.components,
          [id]: {
            ...state.schema.components[id],
            props: { ...state.schema.components[id].props, ...props },
          },
        },
      },
    })),

  selectWidget: (id) => set({ selectedWidgetId: id }),
  setMode: (mode) => set({ mode, selectedWidgetId: null }),
  setSchema: (schema) => set({ schema, isDirty: false }),
  setDashboardId: (id) => set({ dashboardId: id }),
  markClean: () => set({ isDirty: false }),
  setDraggingWidgetType: (type) => set({ draggingWidgetType: type }),
  setWidgetOutput: (widgetId, payload) =>
    set((state) => ({
      widgetOutputs: { ...state.widgetOutputs, [widgetId]: payload },
    })),
}))
