# Phase 2 Implementation Plan — Drag & Drop + Resize

## Goal

Make the canvas fully interactive:
- Drag widgets from the palette onto the canvas at a specific position
- Drag existing widgets to reposition them
- Resize widgets by dragging their handles
- All changes persist to the schema (and autosave to backend)

Phase 1 already has repositioning and resize wired up at the grid level (`isDraggable`, `isResizable`) — Phase 2 completes the missing piece: **drag-from-palette-to-canvas**.

---

## How react-grid-layout External Drop Works

`react-grid-layout` has first-class support for dropping items from outside the grid:

1. Set `isDroppable={true}` on the grid.
2. Set `droppingItem={{ i: '__dropping__', w, h }}` — the ghost placeholder shown while hovering.
3. Make palette items `draggable` and write the widget type into `dataTransfer` on `dragstart`.
4. The grid fires `onDrop(layout, droppedItem, event)` when the user releases — `droppedItem` contains the final `{x, y, w, h}` position.
5. Call `addWidget(type, { x, y, w, h })` with that position.

---

## Changes Required

### 1. Zustand store — `draggingWidgetType`

Add a transient field to communicate the widget type being dragged from the palette to the canvas.

```ts
// New state field
draggingWidgetType: string | null

// New actions
setDraggingWidgetType: (type: string | null) => void
```

No persistence needed — cleared on drop or dragend.

### 2. `WidgetPalette.tsx`

- Add `draggable` attribute to each palette item.
- On `dragstart`: call `setDraggingWidgetType(type)` and write the type into `e.dataTransfer` (as a fallback).
- On `dragend`: call `setDraggingWidgetType(null)` to clean up if the drop was cancelled.
- Add visual feedback: dim the palette item while dragging, show a drag cursor.

```tsx
<div
  draggable
  onDragStart={(e) => {
    setDraggingWidgetType(def.type)
    e.dataTransfer.setData('widgetType', def.type)
    e.dataTransfer.effectAllowed = 'copy'
  }}
  onDragEnd={() => setDraggingWidgetType(null)}
>
  {def.name}
</div>
```

### 3. `Canvas.tsx`

- Add `isDroppable={true}`.
- Derive `droppingItem` from `draggingWidgetType` (use the widget's default `w`/`h` from the registry, fallback to `6x3`).
- Handle `onDrop`: read type from store, call `addWidget(type, position)`, clear `draggingWidgetType`.
- Style the drop placeholder via `.react-grid-placeholder` CSS.

```tsx
<ReactGridLayout
  isDroppable={true}
  droppingItem={droppingItem}        // { i: '__dropping__', w, h }
  onDrop={(_layout, item, _e) => {
    if (!draggingWidgetType) return
    addWidget(draggingWidgetType, { x: item.x, y: item.y, w: item.w, h: item.h })
    setDraggingWidgetType(null)
  }}
  ...
>
```

### 4. Resize handle styling

react-grid-layout renders `.react-resizable-handle` elements. Add CSS to make them visible and styled consistently with the design.

```css
/* in index.css */
.react-resizable-handle {
  @apply opacity-0 transition-opacity;
}
.react-grid-item:hover .react-resizable-handle,
.react-grid-item.selected .react-resizable-handle {
  @apply opacity-100;
}
```

### 5. Drop placeholder styling

Style the blue ghost tile shown while dragging over the canvas:

```css
.react-grid-placeholder {
  @apply bg-blue-100 border-2 border-dashed border-blue-400 rounded-lg opacity-70;
}
```

---

## Files Changed

| File | Change |
|---|---|
| `store/dashboardStore.ts` | Add `draggingWidgetType`, `setDraggingWidgetType` |
| `editor/WidgetPalette.tsx` | Make items draggable, set drag state on dragstart/dragend |
| `editor/Canvas.tsx` | Add `isDroppable`, `droppingItem`, `onDrop` handler |
| `src/index.css` | Style resize handles + drop placeholder |

No new files needed.

---

## Build Order

1. Add `draggingWidgetType` + `setDraggingWidgetType` to store
2. Update `WidgetPalette` with drag events
3. Update `Canvas` with drop props and handler
4. Add CSS for resize handles and placeholder
5. Manual test: drag from palette → drop on canvas, resize, reposition, verify autosave fires

---

## What Is Still Deferred

| Feature | Phase |
|---|---|
| Iframe sandbox / AI widgets | 3+ |
| JSON schema config form (full) | 3 |
| Dashboard versioning | 4 |
| Data source abstraction | 5 |
