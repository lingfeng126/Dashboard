# Custom Drag-and-Drop Dashboard System

## 1. Goals

Build a highly customizable dashboard builder where:

* Users compose layouts via drag & drop
* Components are independently developed and configurable
* Layout and configuration are persisted as schema
* System is extensible via plugin-like architecture
* **AI-generated widgets run safely via iframe sandbox isolation**

Build a highly customizable dashboard builder where:

* Users compose layouts via drag & drop
* Components are independently developed and configurable
* Layout and configuration are persisted as schema
* System is extensible via plugin-like architecture

---

## 2. Tech Stack

### Frontend

* Framework: React (with Vite)
* Language: TypeScript
* State Management: Zustand
* Drag & Drop: React Grid Layout (initial)
* UI Library: TailwindCSS + shadcn/ui
* Form Engine: react-jsonschema-form (or custom lightweight renderer)

### Backend

* Framework: FastAPI
* Language: Python
* Database: PostgreSQL
* ORM: SQLAlchemy

### Optional Infrastructure

* Cache: Redis
* Task Queue: Celery / custom worker

---

## 3. High-Level Architecture

System is divided into 4 core layers:

1. Layout Engine
2. Component System
3. Editor System
4. Data & Persistence Layer

---

## 4. Core Data Model

### Dashboard Schema (Single Source of Truth)

```json
{
  "layout": {
    "type": "grid",
    "columns": 12,
    "items": [
      { "id": "w1", "x": 0, "y": 0, "w": 6, "h": 4 }
    ]
  },
  "components": {
    "w1": {
      "type": "chart",
      "props": {
        "title": "Sales",
        "dataSource": "sales_api"
      }
    }
  }
}
```

---

## 5. Component System (Plugin Architecture)

### Interface Definition

```ts
export interface WidgetDefinition {
  type: string;
  name: string;
  render: (props: any) => React.ReactNode;
  configSchema: JSONSchema;
  defaultProps: Record<string, any>;
}
```

### Registry

```ts
class WidgetRegistry {
  private widgets = new Map<string, WidgetDefinition>();

  register(widget: WidgetDefinition) {
    this.widgets.set(widget.type, widget);
  }

  get(type: string) {
    return this.widgets.get(type);
  }
}
```

---

## 6. Layout Engine

Use grid-based layout:

* 12-column system
* Each widget has (x, y, w, h)

### Responsibilities

* Dragging
* Resizing
* Collision handling

---

## 7. Editor vs Runtime Separation

### Editor Mode

* Drag & drop enabled
* Resize enabled
* Selection state
* Config panel visible

### Runtime Mode

* Pure rendering
* No editing logic

### Pattern

```ts
if (mode === 'edit') {
  return <EditableCanvas />
} else {
  return <StaticRenderer />
}
```

---

## 8. State Management

### Global Store

```ts
{
  schema,
  selectedWidgetId,
  mode: 'edit' | 'view'
}
```

### Actions

* addWidget
* removeWidget
* updateLayout
* updateProps
* selectWidget

---

## 9. Editor UI Structure

### Layout

* Left: Component Palette
* Center: Canvas
* Right: Inspector Panel

### Component Palette

* List of registered widgets
* Drag source

### Canvas

* Grid layout container
* Drop target

### Inspector Panel

* Dynamic form generated from configSchema

---

## 10. Configuration System

Each widget defines JSON schema:

```ts
const schema = {
  type: "object",
  properties: {
    title: { type: "string" },
    chartType: {
      type: "string",
      enum: ["line", "bar"]
    }
  }
}
```

---

## 11. Backend Design

### Tables

#### dashboard

```
id (pk)
name
schema_json (jsonb)
version
created_at
updated_at
```

#### dashboard_versions

```
id
dashboard_id
schema_json
created_at
```

---

## 12. API Design

### Endpoints

* GET /dashboards/:id
* POST /dashboards
* PUT /dashboards/:id
* POST /dashboards/:id/publish
* GET /dashboards/:id/versions

---

## 13. Data Layer Abstraction

### Data Source Definition

```ts
{
  id: "sales_api",
  type: "rest",
  config: {
    url: "/api/sales"
  }
}
```

### Future Extensions

* caching
* transformation pipeline
* shared queries

---

## 14. Performance Strategy

* Memoize widget rendering
* Lazy load heavy widgets
* Debounce layout updates
* Virtualize large lists

---

## 15. Folder Structure

```
/src
  /components
    /widgets
    /editor
  /core
    registry.ts
    schema.ts
  /store
  /pages
  /services
```

---

## 16. Implementation Phases

### Phase 1 (MVP)

* Static layout
* 2 widgets
* Render from schema

### Phase 2

* Drag & drop
* Resize

### Phase 3

* Widget registry
* Config panel

### Phase 4

* Persistence
* Versioning

### Phase 5

* Data abstraction

---

## 17. Risks & Tradeoffs

### Risks

* Over-engineering too early
* Performance bottlenecks with many widgets
* Complex state synchronization

### Tradeoffs

* Flexibility vs simplicity
* Schema complexity vs usability

---

## 18. Iframe Sandbox & Isolation Model (Critical for AI Widgets)

### Overview

AI-generated widgets are treated as **untrusted code** and must run in an isolated environment.

We use **iframe sandboxing + cross-origin isolation (eventually)**.

---

### Sandbox Configuration

```html
<iframe
  src="/widget-runtime.html"
  sandbox="allow-scripts"
  referrerpolicy="no-referrer"
></iframe>
```

### Allowed Capabilities

* JavaScript execution (`allow-scripts`)

### Explicitly Disallowed

* Same-origin access (`allow-same-origin`) ❌
* Form submission (`allow-forms`) ❌
* Top navigation (`allow-top-navigation`) ❌
* Popups (`allow-popups`) ❌

---

### Isolation Guarantees

With this configuration:

* Widget **cannot access parent DOM**
* Widget **cannot read cookies/localStorage of app**
* Widget **cannot navigate parent window**
* Widget **cannot perform privileged actions**

---

### Communication Channel (postMessage)

All interactions must go through a strict message protocol.

#### Message Types

```ts
export type WidgetMessage =
  | { type: 'mount'; props: any }
  | { type: 'update'; props: any }
  | { type: 'unmount' }
  | { type: 'event'; payload: any }
```

#### Parent → Widget

```ts
iframe.contentWindow.postMessage({ type: 'mount', props }, '*')
```

#### Widget → Parent

```ts
window.parent.postMessage({ type: 'event', payload }, '*')
```

#### Origin Validation (Required in production)

```ts
window.addEventListener('message', (e) => {
  if (e.origin !== 'https://widgets.example.com') return
})
```

---

### Runtime HTML Template (widget-runtime.html)

```html
<!DOCTYPE html>
<html>
  <body>
    <div id="root"></div>
    <script>
      let widget = null

      window.addEventListener('message', async (e) => {
        const { type, props, code } = e.data

        if (type === 'load') {
          // Load widget code safely (pre-validated)
          const module = new Function(code)()
          widget = module.default
        }

        if (type === 'mount' && widget) {
          widget.mount(document.getElementById('root'), props)
        }

        if (type === 'update' && widget?.update) {
          widget.update(props)
        }

        if (type === 'unmount' && widget?.unmount) {
          widget.unmount()
        }
      })
    </script>
  </body>
</html>
```

---

### ASCII Architecture Diagram

```
+--------------------------------------------------+
|                  Main App (React)                |
|--------------------------------------------------|
|  Dashboard Renderer                              |
|  Widget Host (iframe wrapper)                    |
|  Message Bridge                                  |
+------------------------+-------------------------+
                         |
                         | postMessage
                         v
+--------------------------------------------------+
|            Iframe Sandbox (Isolated)              |
|--------------------------------------------------|
|  widget-runtime.html                             |
|                                                  |
|  +--------------------------------------------+  |
|  |         Widget Runtime Environment         |  |
|  |--------------------------------------------|  |
|  |  AI Generated Widget Code                  |  |
|  |  mount / update / unmount lifecycle        |  |
|  +--------------------------------------------+  |
+--------------------------------------------------+
```

---

### Deployment Evolution

#### Phase 1 (MVP)

* Same origin (`app.example.com`)
* Strict sandbox flags

#### Phase 2 (Recommended)

* Move runtime to subdomain:

  * `widgets.example.com`
* Enforce cross-origin isolation

#### Phase 3 (Advanced)

* CDN-hosted widget bundles
* Versioned runtimes
* Per-widget sandbox policies

---

### Security Notes

* Never enable `allow-same-origin` unless fully trusted
* Never execute raw AI code without validation
* Always validate message origin
* Consider adding execution timeout / watchdog

---

## 19. Future Enhancements

* Nested layouts (tabs, sections)
* Real-time collaboration
* Permissions system
* Template marketplace

---

## Conclusion

This system should be treated as a platform, not a feature.

Start simple, enforce schema discipline, and grow iteratively.

