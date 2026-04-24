# MVP Implementation Plan

## Scope

Phase 1 only. Goal: schema-driven dashboard rendering with 2 built-in widgets, a basic editor UI, and a backend to persist the schema.

**Deferred to later phases:**
- Drag & drop from palette (Phase 2)
- Resize (Phase 2)
- Iframe sandbox / AI widgets (Phase 3+)
- JSON schema-driven config form (Phase 3)
- Dashboard versioning (Phase 4)
- Data source abstraction (Phase 5)
- Redis, Celery (not needed for MVP)

---

## Folder Structure

```
Dashboard/
├── frontend/
│   ├── src/
│   │   ├── core/
│   │   │   ├── registry.ts         # WidgetRegistry class (singleton Map)
│   │   │   └── types.ts            # DashboardSchema, WidgetDefinition
│   │   ├── store/
│   │   │   └── dashboardStore.ts   # Zustand store
│   │   ├── widgets/
│   │   │   ├── TextWidget.tsx
│   │   │   └── MetricWidget.tsx
│   │   ├── editor/
│   │   │   ├── Canvas.tsx          # Grid layout renderer
│   │   │   ├── WidgetPalette.tsx   # Widget list (drag source)
│   │   │   ├── Inspector.tsx       # Config form for selected widget
│   │   │   └── EditorLayout.tsx    # Left / Center / Right shell
│   │   ├── pages/
│   │   │   └── DashboardPage.tsx
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
└── backend/
    ├── app/
    │   ├── main.py
    │   ├── database.py
    │   ├── models.py               # Dashboard SQLAlchemy model
    │   ├── schemas.py              # Pydantic request/response types
    │   └── routers/
    │       └── dashboards.py       # CRUD endpoints
    └── requirements.txt
```

---

## Layer-by-Layer Breakdown

### 1. Core Types (`core/types.ts`)

```ts
export interface LayoutItem {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DashboardSchema {
  layout: {
    type: 'grid';
    columns: number;
    items: LayoutItem[];
  };
  components: Record<string, {
    type: string;
    props: Record<string, any>;
  }>;
}

export interface WidgetDefinition {
  type: string;
  name: string;
  render: (props: any) => React.ReactNode;
  configSchema: Record<string, { type: string; label: string }>;
  defaultProps: Record<string, any>;
}
```

### 2. Widget Registry (`core/registry.ts`)

Singleton `WidgetRegistry` backed by a `Map<string, WidgetDefinition>`. Exposes `register`, `get`, and `list`.

### 3. Two Widgets

- **TextWidget** — renders a title and body text.
  - configSchema: `{ title: string, content: string }`
- **MetricWidget** — renders a label with a numeric value and optional unit.
  - configSchema: `{ label: string, value: number, unit: string }`

Both are registered into the global registry at app startup.

### 4. Zustand Store (`store/dashboardStore.ts`)

```ts
state: {
  schema: DashboardSchema;
  mode: 'edit' | 'view';
  selectedWidgetId: string | null;
}

actions:
  addWidget(type: string, layoutItem: LayoutItem)
  removeWidget(id: string)
  updateLayout(items: LayoutItem[])
  updateProps(id: string, props: Record<string, any>)
  selectWidget(id: string | null)
  setMode(mode: 'edit' | 'view')
```

### 5. Editor UI

- **EditorLayout** — three-column shell: palette (left), canvas (center), inspector (right). Hidden in view mode.
- **Canvas** — renders `react-grid-layout` grid from `schema.layout`. In edit mode each cell gets a selection border; clicking calls `selectWidget`.
- **WidgetPalette** — lists widgets from the registry. For MVP, clicking a widget adds it to the grid at a default position (drag-from-palette deferred to Phase 2).
- **Inspector** — reads `selectedWidgetId`, renders a simple inline form from `configSchema`, writes back via `updateProps` on change.
- Mode toggle button (edit ↔ view) in the top bar.

### 6. Backend (FastAPI)

**Table: `dashboard`**
```
id          UUID (pk)
name        TEXT
schema_json JSONB
created_at  TIMESTAMP
updated_at  TIMESTAMP
```

**Endpoints:**
```
GET    /dashboards/{id}   → return schema
POST   /dashboards        → create with initial schema
PUT    /dashboards/{id}   → overwrite schema_json
```

Frontend autosaves via a debounced (~500 ms) `PUT` whenever the store's schema changes.

---

## Tech Stack (MVP subset)

| Layer | Choice |
|---|---|
| Frontend framework | React 18 + Vite + TypeScript |
| State | Zustand |
| Layout | react-grid-layout |
| Styling | TailwindCSS + shadcn/ui |
| Backend | FastAPI |
| ORM | SQLAlchemy (sync, psycopg2) |
| Database | PostgreSQL |

---

## Build Order

1. `frontend/` scaffold — Vite + TS + Tailwind + shadcn
2. `core/types.ts` + `core/registry.ts`
3. `TextWidget` + `MetricWidget`, register both
4. Zustand store
5. `Canvas` + `EditorLayout` + `WidgetPalette` + `Inspector`
6. `DashboardPage` wiring it all together (hardcoded seed schema for now)
7. `backend/` scaffold — FastAPI + SQLAlchemy + Alembic migration
8. CRUD endpoints + Pydantic schemas
9. Frontend API service (`services/api.ts`) + autosave hook
