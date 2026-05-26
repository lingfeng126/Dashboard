import { useEffect, useRef } from 'react'
import { EditorLayout } from '@/editor/EditorLayout'
import { useDashboardStore } from '@/store/dashboardStore'
import { api } from '@/services/api'

const DASHBOARD_ID_KEY = 'dashboard_id'

export function DashboardPage() {
  const { schema, dashboardId, isDirty, setSchema, setDashboardId, markClean, loadCustomWidgets } =
    useDashboardStore()
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // On mount: load existing dashboard or create one, then fetch custom widgets.
  // loadCustomWidgets runs after getDashboard so it can patch any custom_* components
  // whose props are missing `code` (legacy schemas from before code was stored in props).
  useEffect(() => {
    const savedId = localStorage.getItem(DASHBOARD_ID_KEY)
    if (savedId) {
      api
        .getDashboard(savedId)
        .then((d) => {
          setSchema(d.schema_json)
          setDashboardId(d.id)
          return loadCustomWidgets(d.schema_json)
        })
        .catch(() => {
          // Backend not available — work offline with seed schema
          loadCustomWidgets()
        })
    } else {
      api
        .createDashboard('My Dashboard', schema)
        .then((d) => {
          setDashboardId(d.id)
          localStorage.setItem(DASHBOARD_ID_KEY, d.id)
          loadCustomWidgets()
        })
        .catch(() => {
          // Backend not available — work offline
          loadCustomWidgets()
        })
    }
  // Only run once on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced autosave whenever schema changes
  useEffect(() => {
    if (!isDirty || !dashboardId) return
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current)
    autosaveTimer.current = setTimeout(() => {
      api
        .updateDashboard(dashboardId, schema)
        .then(markClean)
        .catch(() => {/* ignore if backend is down */})
    }, 500)
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current)
    }
  }, [schema, isDirty, dashboardId, markClean])

  return <EditorLayout />
}
