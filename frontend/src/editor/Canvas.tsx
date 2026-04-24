import { useEffect, useRef, useState } from 'react'
import ReactGridLayout from 'react-grid-layout'
import { useDashboardStore } from '@/store/dashboardStore'
import { registry } from '@/core/registry'

export function Canvas() {
  const {
    schema,
    mode,
    selectedWidgetId,
    draggingWidgetType,
    selectWidget,
    updateLayout,
    removeWidget,
    addWidget,
    setDraggingWidgetType,
  } = useDashboardStore()

  const isEdit = mode === 'edit'

  const containerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(800)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const layout = schema.layout.items.map((item) => ({
    i: item.id,
    x: item.x,
    y: item.y,
    w: item.w,
    h: item.h,
  }))

  // Build the dropping placeholder size from the widget's defaults
  const droppingDef = draggingWidgetType ? registry.get(draggingWidgetType) : null
  const droppingItem = droppingDef
    ? { i: '__dropping__', w: 6, h: 3 }
    : undefined

  function handleLayoutChange(newLayout: ReactGridLayout.Layout[]) {
    if (!isEdit) return
    // Filter out the dropping placeholder
    const real = newLayout.filter((l) => l.i !== '__dropping__')
    updateLayout(real.map((l) => ({ id: l.i, x: l.x, y: l.y, w: l.w, h: l.h })))
  }

  function handleDrop(_layout: ReactGridLayout.Layout[], item: ReactGridLayout.Layout) {
    const type = draggingWidgetType ?? item.i
    if (!type || type === '__dropping__') return
    addWidget(type, { x: item.x, y: item.y, w: item.w, h: item.h })
    setDraggingWidgetType(null)
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-auto bg-gray-50 p-4">
      {schema.layout.items.length === 0 && !draggingWidgetType ? (
        <div className="h-full flex items-center justify-center text-gray-400 text-sm">
          {isEdit ? 'Drag a widget from the palette or click to add.' : 'No widgets yet.'}
        </div>
      ) : (
        <ReactGridLayout
          className="layout"
          layout={layout}
          cols={schema.layout.columns}
          rowHeight={60}
          width={width}
          isDraggable={isEdit}
          isResizable={isEdit}
          isDroppable={isEdit}
          droppingItem={droppingItem}
          onLayoutChange={handleLayoutChange}
          onDrop={handleDrop}
          resizeHandles={['se', 'sw']}
        >
          {schema.layout.items.map((item) => {
            const component = schema.components[item.id]
            if (!component) return null
            const def = registry.get(component.type)
            const isSelected = selectedWidgetId === item.id

            return (
              <div
                key={item.id}
                onClick={() => isEdit && selectWidget(item.id)}
                className={[
                  'bg-white rounded-lg border overflow-hidden transition-shadow group',
                  isEdit ? 'cursor-pointer hover:shadow-md' : '',
                  isSelected ? 'ring-2 ring-blue-500 border-blue-300' : 'border-gray-200',
                ].join(' ')}
              >
                <div className="h-full p-3 relative">
                  {def ? (
                    def.render(component.props)
                  ) : (
                    <div className="text-xs text-red-500">Unknown widget: {component.type}</div>
                  )}
                  {isEdit && isSelected && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        removeWidget(item.id)
                      }}
                      className="absolute top-1 right-1 w-5 h-5 flex items-center justify-center rounded bg-red-100 text-red-600 hover:bg-red-200 text-xs leading-none"
                      title="Remove widget"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </ReactGridLayout>
      )}
    </div>
  )
}
