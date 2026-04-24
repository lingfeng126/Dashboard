import { useEffect, useRef, useState } from 'react'
import type { HostMessage, WidgetMessage } from '@/core/types'

interface Props {
  props: Record<string, unknown>
}

export function IframeWidgetHost({ props }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const prevPropsRef = useRef<Record<string, unknown> | null>(null)

  function post(msg: HostMessage) {
    iframeRef.current?.contentWindow?.postMessage(msg, '*')
  }

  // Handle messages from the iframe
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.source !== iframeRef.current?.contentWindow) return
      const msg = e.data as WidgetMessage
      if (msg.type === 'ready') {
        setReady(true)
        setError(null)
        post({ type: 'mount', props })
        prevPropsRef.current = props
      }
      if (msg.type === 'error') {
        setError(msg.message)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  // props intentionally excluded — handled separately below
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load / reload when code changes
  useEffect(() => {
    const code = props.code as string | undefined
    if (!code) return
    setReady(false)
    prevPropsRef.current = null
    // Small delay lets the iframe finish any previous unmount
    const t = setTimeout(() => post({ type: 'load', code }), 50)
    return () => clearTimeout(t)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.code])

  // Send update when non-code props change
  useEffect(() => {
    if (!ready || !prevPropsRef.current) return
    if (props.code !== prevPropsRef.current.code) return // handled by load effect
    post({ type: 'update', props })
    prevPropsRef.current = props
  }, [props, ready])

  // Unmount on component destroy
  useEffect(() => {
    return () => post({ type: 'unmount' })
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
