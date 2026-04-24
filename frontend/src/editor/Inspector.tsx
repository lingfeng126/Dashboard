import { useDashboardStore } from '@/store/dashboardStore'
import { registry } from '@/core/registry'

export function Inspector() {
  const { schema, selectedWidgetId, updateProps } = useDashboardStore()

  if (!selectedWidgetId) {
    return (
      <aside className="w-56 border-l border-gray-200 bg-white p-3 shrink-0">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Inspector</h2>
        <p className="text-xs text-gray-400">Select a widget to configure it.</p>
      </aside>
    )
  }

  const component = schema.components[selectedWidgetId]
  if (!component) return null
  const def = registry.get(component.type)
  if (!def) return null

  return (
    <aside className="w-56 border-l border-gray-200 bg-white p-3 shrink-0 overflow-y-auto">
      <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        {def.name}
      </h2>
      <div className="flex flex-col gap-3">
        {Object.entries(def.configSchema).map(([key, field]) => {
          const value = component.props[key]

          return (
            <label key={key} className="flex flex-col gap-1">
              <span className="text-xs text-gray-500">{field.label}</span>
              {field.type === 'boolean' ? (
                <input
                  type="checkbox"
                  checked={Boolean(value)}
                  onChange={(e) => updateProps(selectedWidgetId, { [key]: e.target.checked })}
                  className="h-4 w-4"
                />
              ) : field.type === 'number' ? (
                <input
                  type="number"
                  value={value as number ?? 0}
                  onChange={(e) =>
                    updateProps(selectedWidgetId, { [key]: Number(e.target.value) })
                  }
                  className="border border-gray-200 rounded px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-blue-400"
                />
              ) : (
                <textarea
                  value={value as string ?? ''}
                  rows={key === 'content' ? 4 : 1}
                  onChange={(e) => updateProps(selectedWidgetId, { [key]: e.target.value })}
                  className="border border-gray-200 rounded px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none"
                />
              )}
            </label>
          )
        })}
      </div>
    </aside>
  )
}
