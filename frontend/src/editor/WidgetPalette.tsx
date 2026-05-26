import { registry } from '@/core/registry'
import { useDashboardStore } from '@/store/dashboardStore'

export function WidgetPalette() {
  const { addWidget, setDraggingWidgetType, availableWidgets } = useDashboardStore()
  // Fall back to the static registry list while the async fetch hasn't resolved yet
  const widgets = availableWidgets.length > 0 ? availableWidgets : registry.list()

  return (
    <aside className="w-48 border-r border-gray-200 bg-white p-3 flex flex-col gap-2 shrink-0">
      <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Widgets</h2>
      <p className="text-xs text-gray-400 mb-1">Click or drag onto canvas</p>
      {widgets.map((def) => (
        <div
          key={def.type}
          draggable
          onClick={() => addWidget(def.type)}
          onDragStart={(e) => {
            setDraggingWidgetType(def.type)
            // Note: browsers lowercase all dataTransfer keys
            e.dataTransfer.setData('widgetType', def.type)
            e.dataTransfer.effectAllowed = 'copy'
          }}
          onDragEnd={() => setDraggingWidgetType(null)}
          className="px-3 py-2 rounded border border-gray-200 bg-gray-50 hover:bg-blue-50 hover:border-blue-300 text-sm text-gray-700 transition-colors cursor-grab active:cursor-grabbing select-none"
        >
          ⠿ {def.name}
        </div>
      ))}
    </aside>
  )
}
