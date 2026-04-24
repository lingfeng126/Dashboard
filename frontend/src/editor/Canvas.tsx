import { useEffect, useRef, useState } from 'react'
import ReactGridLayout from 'react-grid-layout'
import { useDashboardStore } from '@/store/dashboardStore'
import { registry } from '@/core/registry'

const ROW_HEIGHT = 60
const PADDING = 16 // matches p-4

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
    // static in view mode — fully locks drag and resize
    static: !isEdit,
  }))

  function handleLayoutChange(newLayout: ReactGridLayout.Layout[]) {
    if (!isEdit) return
    updateLayout(newLayout.map((l) => ({ id: l.i, x: l.x, y: l.y, w: l.w, h: l.h })))
  }

  // --- External drop: handled at container level (more reliable than isDroppable) ---

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    if (!isEdit || !e.dataTransfer.types.includes('widgettype')) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    const type = e.dataTransfer.getData('widgetType')
    if (!type || !isEdit) return

    const rect = containerRef.current!.getBoundingClientRect()
    const colWidth = width / schema.layout.columns
    const scrollTop = containerRef.current!.scrollTop

    const relX = e.clientX - rect.left - PADDING
    const relY = e.clientY - rect.top - PADDING + scrollTop

    const widgetW = 6
    const col = Math.max(0, Math.min(Math.floor(relX / colWidth), schema.layout.columns - widgetW))
    const row = Math.max(0, Math.floor(relY / ROW_HEIGHT))

    addWidget(type, { x: col, y: row, w: widgetW, h: 3 })
    setDraggingWidgetType(null)
  }

  return (
    <div
      ref={containerRef}
      className={[
        'flex-1 overflow-auto bg-gray-50 p-4',
        isEdit && draggingWidgetType ? 'outline-2 outline-dashed outline-blue-300 outline-offset-[-8px]' : '',
      ].join(' ')}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {schema.layout.items.length === 0 ? (
        <div className="h-full flex items-center justify-center text-gray-400 text-sm">
          {isEdit ? 'Drag a widget from the palette or click to add.' : 'No widgets yet.'}
        </div>
      ) : (
        <ReactGridLayout
          className="layout"
          layout={layout}
          cols={schema.layout.columns}
          rowHeight={ROW_HEIGHT}
          width={width}
          isDraggable={isEdit}
          isResizable={isEdit}
          onLayoutChange={handleLayoutChange}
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
                  'bg-white rounded-lg border overflow-hidden transition-shadow',
                  isEdit ? 'cursor-pointer hover:shadow-md' : '',
                  isSelected ? 'ring-2 ring-blue-500 border-blue-300' : 'border-gray-200',
                ].join(' ')}
              >
                <div className="h-full p-3 relative">
                  {def ? (
                    // Inject _widgetId so iframe widgets can register their outputs
                    def.render({ ...component.props, _widgetId: item.id })
                  ) : (
                    <div className="text-xs text-red-500">Unknown widget: {component.type}</div>
                  )}
                  {/* Overlay captures clicks in edit mode — needed for iframe-based widgets
                      where mouse events don't bubble out of the iframe */}
                  {isEdit && !isSelected && (
                    <div
                      className="absolute inset-0 cursor-pointer"
                      onClick={() => selectWidget(item.id)}
                    />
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
