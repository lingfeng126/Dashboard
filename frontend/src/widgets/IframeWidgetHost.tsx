import { useEffect, useRef, useState } from 'react'
import type { HostMessage, WidgetMessage } from '@/core/types'
import { useDashboardStore } from '@/store/dashboardStore'

interface Props {
  props: Record<string, unknown>
}

export function IframeWidgetHost({ props }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const prevCodeRef = useRef<string | undefined>(undefined)
  // true once the iframe runtime has signalled 'init' (its listener is set up)
  const initializedRef = useRef(false)

  const widgetOutputs = useDashboardStore((s) => s.widgetOutputs)
  const setWidgetOutput = useDashboardStore((s) => s.setWidgetOutput)

  const widgetId = props._widgetId as string | undefined

  // Refs so the stable onMessage listener always reads the latest values
  const propsRef = useRef(props)
  propsRef.current = props
  const widgetOutputsRef = useRef(widgetOutputs)
  widgetOutputsRef.current = widgetOutputs

  function post(msg: HostMessage) {
    iframeRef.current?.contentWindow?.postMessage(msg, '*')
  }

  // Listen for messages from the iframe — registered once per widgetId, not on every render.
  // 'init'  → runtime listener is ready; respond with 'load' (eliminates the 50ms timer race)
  // 'ready' → code was evaluated; respond with 'mount'
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.source !== iframeRef.current?.contentWindow) return
      const msg = e.data as WidgetMessage

      if (msg.type === 'init') {
        initializedRef.current = true
        const code = propsRef.current.code as string | undefined
        if (code) {
          prevCodeRef.current = code
          setReady(false)
          post({ type: 'load', code })
        }
      }

      if (msg.type === 'ready') {
        setReady(true)
        setError(null)
        post({ type: 'mount', props: { ...propsRef.current, _outputs: widgetOutputsRef.current } })
      }

      if (msg.type === 'error') {
        setError(msg.message)
      }

      if (msg.type === 'event' && widgetId) {
        setWidgetOutput(widgetId, msg.payload)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [widgetId])

  // Reload only when code changes *after* the runtime has already initialised.
  // Initial load is handled by the 'init' handler above.
  useEffect(() => {
    const code = props.code as string | undefined
    if (!code || !initializedRef.current || code === prevCodeRef.current) return
    prevCodeRef.current = code
    setReady(false)
    post({ type: 'load', code })
    return () => {
      prevCodeRef.current = undefined
      initializedRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.code])

  // Send update when props or any widget's output changes
  useEffect(() => {
    if (!ready) return
    post({ type: 'update', props: { ...props, _outputs: widgetOutputs } })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props, widgetOutputs, ready])

  // Unmount on destroy
  useEffect(() => {
    return () => post({ type: 'unmount' })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="relative h-full w-full">
      {error && (
        <div className="absolute inset-0 z-10 bg-red-50 border border-red-200 rounded p-2 text-xs text-red-700 font-mono overflow-auto whitespace-pre-wrap">
          {error}
        </div>
      )}
      <iframe
        ref={iframeRef}
        src="/widget-runtime.html"
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        className="w-full h-full border-0"
        title="widget-sandbox"
      />
    </div>
  )
}
