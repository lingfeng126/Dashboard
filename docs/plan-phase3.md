# Phase 3 Implementation Plan — Config Panel + Iframe Sandbox

## Goal

Two major features:

1. **Full JSON Schema config panel** — upgrade Inspector from a hand-rolled form to a proper schema-driven renderer, enabling richer field types and paving the way for complex widget configs.
2. **Iframe sandbox + AI widget** — untrusted/AI-generated widget code runs safely in a sandboxed iframe with a strict postMessage protocol.

---

## Feature 1: JSON Schema Config Panel

### What changes

The current `configSchema` on `WidgetDefinition` uses a custom simplified type:

```ts
// Phase 1/2 (current)
configSchema: Record<string, { type: 'string' | 'number' | 'boolean'; label: string }>
```

Phase 3 upgrades it to a JSON Schema subset so widgets can declare richer fields:

```ts
// Phase 3
interface JSONSchemaProperty {
  type: 'string' | 'number' | 'integer' | 'boolean'
  title: string                  // replaces 'label'
  description?: string
  enum?: string[]                // renders as <select>
  default?: unknown
  minimum?: number
  maximum?: number
}

interface WidgetConfigSchema {
  type: 'object'
  properties: Record<string, JSONSchemaProperty>
  required?: string[]
}
```

`WidgetDefinition.configSchema` becomes `WidgetConfigSchema`.

### Inspector renderer

`Inspector.tsx` iterates `configSchema.properties` and renders the appropriate input per `type` and presence of `enum`:

| Schema | Rendered as |
|---|---|
| `type: string` | `<textarea>` (multiline) or `<input type="text">` |
| `type: string` + `enum` | `<select>` |
| `type: number` / `integer` | `<input type="number">` with optional min/max |
| `type: boolean` | Toggle / checkbox |

Validation: required fields get a red border when empty.

### Files changed

| File | Change |
|---|---|
| `core/types.ts` | Replace `ConfigField` with `JSONSchemaProperty` + `WidgetConfigSchema` |
| `editor/Inspector.tsx` | Rewrite form renderer against new schema |
| `widgets/TextWidget.tsx` | Update `configSchema` to new shape |
| `widgets/MetricWidget.tsx` | Update `configSchema` to new shape; add `enum` for chart type future-proofing |

---

## Feature 2: Iframe Sandbox + AI Widget

### Overview

An `ai` widget type stores raw JavaScript code in its `props.code`. The canvas renders it inside a sandboxed iframe. The iframe runtime executes the code and communicates back via `postMessage`.

```
Canvas
 └── IframeWidgetHost (React component)
       └── <iframe sandbox="allow-scripts" src="/widget-runtime.html">
                 ↕ postMessage
             widget-runtime.html
               └── AI widget code (mount / update / unmount)
```

---

### postMessage Protocol

Defined in `core/types.ts`:

```ts
// Parent → iframe
export type HostMessage =
  | { type: 'load'; code: string }
  | { type: 'mount'; props: Record<string, unknown> }
  | { type: 'update'; props: Record<string, unknown> }
  | { type: 'unmount' }

// iframe → parent
export type WidgetMessage =
  | { type: 'ready' }
  | { type: 'event'; payload: unknown }
  | { type: 'error'; message: string }
```

---

### `widget-runtime.html` (in `frontend/public/`)

Minimal sandboxed page that receives code via `postMessage`, executes it, then calls lifecycle methods:

```html
<!DOCTYPE html>
<html>
  <body>
    <div id="root"></div>
    <script>
      let widget = null

      window.addEventListener('message', (e) => {
        const msg = e.data
        try {
          if (msg.type === 'load') {
            const factory = new Function(msg.code + '\nreturn widget;')
            widget = factory()
            window.parent.postMessage({ type: 'ready' }, '*')
          }
          if (msg.type === 'mount' && widget)   widget.mount(document.getElementById('root'), msg.props)
          if (msg.type === 'update' && widget?.update) widget.update(msg.props)
          if (msg.type === 'unmount' && widget?.unmount) widget.unmount()
        } catch (err) {
          window.parent.postMessage({ type: 'error', message: String(err) }, '*')
        }
      })
    </script>
  </body>
</html>
```

Iframe attributes:
- `sandbox="allow-scripts"` — JS only, no same-origin, no forms, no navigation
- `referrerpolicy="no-referrer"`
- No `src` origin validation in MVP (added in Phase 4 when moved to subdomain)

---

### `IframeWidgetHost.tsx` (new, in `widgets/`)

React component that wraps the iframe and manages the postMessage lifecycle:

```
mount  → post 'load' (code) → wait for 'ready' → post 'mount' (props)
update → post 'update' (props)         [when props change]
unmount → post 'unmount'               [on React unmount]
```

Uses `useRef` for the iframe element and `useEffect` for lifecycle management. Props changes trigger `update` messages.

Error messages from the iframe are shown as an overlay inside the widget cell.

### `AiWidget` definition (new, in `widgets/AiWidget.tsx`)

```ts
export const aiWidgetDefinition: WidgetDefinition = {
  type: 'ai',
  name: 'AI Widget',
  render: (props) => <IframeWidgetHost props={props} />,
  configSchema: {
    type: 'object',
    properties: {
      code: {
        type: 'string',
        title: 'Widget Code',
        description: 'JavaScript that exports a { mount, update?, unmount? } object as `widget`',
      },
    },
  },
  defaultProps: { code: 'var widget = { mount: function(root, props) { root.textContent = "Hello"; } }' },
}
```

The Inspector renders the `code` field as a `<textarea>` (or a code editor if we add one later).

---

## Files Summary

| File | Status | Change |
|---|---|---|
| `core/types.ts` | modify | Add `WidgetConfigSchema`, `HostMessage`, `WidgetMessage`; remove old `ConfigField` |
| `editor/Inspector.tsx` | modify | JSON Schema form renderer |
| `widgets/TextWidget.tsx` | modify | Update configSchema shape |
| `widgets/MetricWidget.tsx` | modify | Update configSchema shape |
| `widgets/IframeWidgetHost.tsx` | **new** | iframe wrapper + postMessage lifecycle |
| `widgets/AiWidget.tsx` | **new** | AI widget definition |
| `widgets/index.ts` | modify | Register `aiWidgetDefinition` |
| `public/widget-runtime.html` | **new** | Sandboxed runtime page |

No backend changes needed — AI widget code is stored as a string in `props.code` inside `schema_json`.

---

## Build Order

1. Update `core/types.ts` — new schema types + message types
2. Update `TextWidget` + `MetricWidget` configSchemas
3. Rewrite `Inspector.tsx` — JSON Schema form renderer
4. Create `public/widget-runtime.html`
5. Create `IframeWidgetHost.tsx`
6. Create `AiWidget.tsx` + register in `widgets/index.ts`
7. Manual test: configure Text/Metric via new form; add AI widget, write code, verify sandbox isolation

---

## What Is Still Deferred

| Feature | Phase |
|---|---|
| Move iframe runtime to subdomain | 4 |
| Origin validation on postMessage | 4 |
| Dashboard versioning | 4 |
| Data source abstraction | 5 |
| Real-time collaboration | Future |
