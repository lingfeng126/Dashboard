import { useDashboardStore } from '@/store/dashboardStore'
import { WidgetPalette } from './WidgetPalette'
import { Canvas } from './Canvas'
import { Inspector } from './Inspector'

export function EditorLayout() {
  const { mode, setMode } = useDashboardStore()
  const isEdit = mode === 'edit'

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Top bar */}
      <header className="h-12 flex items-center justify-between px-4 bg-white border-b border-gray-200 shrink-0">
        <span className="text-sm font-semibold text-gray-800">Dashboard</span>
        <button
          onClick={() => setMode(isEdit ? 'view' : 'edit')}
          className={[
            'px-3 py-1.5 rounded text-sm font-medium transition-colors',
            isEdit
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
          ].join(' ')}
        >
          {isEdit ? 'Done Editing' : 'Edit'}
        </button>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {isEdit && <WidgetPalette />}
        <Canvas />
        {isEdit && <Inspector />}
      </div>
    </div>
  )
}
