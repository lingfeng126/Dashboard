import { registry } from '@/core/registry'
import { useDashboardStore } from '@/store/dashboardStore'

export function WidgetPalette() {
  const addWidget = useDashboardStore((s) => s.addWidget)
  const widgets = registry.list()

  return (
    <aside className="w-48 border-r border-gray-200 bg-white p-3 flex flex-col gap-2 shrink-0">
      <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Widgets</h2>
      {widgets.map((def) => (
        <button
          key={def.type}
          onClick={() => addWidget(def.type)}
          className="text-left px-3 py-2 rounded border border-gray-200 bg-gray-50 hover:bg-blue-50 hover:border-blue-300 text-sm text-gray-700 transition-colors"
        >
          + {def.name}
        </button>
      ))}
    </aside>
  )
}
