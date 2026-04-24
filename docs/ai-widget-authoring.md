# AI Widget Authoring Guide

AI widgets let you write raw JavaScript that runs inside a sandboxed iframe. You write a small object with lifecycle methods, and the dashboard calls them at the right time.

---

## The Widget Contract

Your code must assign an object to `var widget`. The object must implement at least `mount`.

```js
var widget = {
  mount: function(root, props) { /* required */ },
  update: function(props) {},    /* optional */
  unmount: function() {}         /* optional */
};
```

### `mount(root, props)`

Called once when the widget is first placed on the canvas, and again whenever the code itself changes.

- `root` — the DOM element to render into (`<div id="root">`)
- `props` — the current widget props from the inspector (plain object)

### `update(props)`

Called when inspector props change **without** a code change. `root` is **not** passed — use `document.getElementById('root')` if you need it.

If you don't define `update`, the dashboard falls back to calling `mount` again automatically.

### `unmount()`

Called when the widget is removed from the canvas. Use it to clean up timers, event listeners, or external connections. Optional.

---

## Props

Props come from the inspector fields you define on the widget. They are plain values — strings, numbers, booleans.

```js
// Example: props = { title: "Sales", value: 42000, unit: "$" }
mount: function(root, props) {
  root.textContent = props.title + ': ' + props.value + props.unit;
}
```

Always guard against missing props with `|| default`:

```js
var title = props.title || 'Untitled';
var count = props.count || 0;
```

---

## Sandbox Constraints

The widget runs inside `<iframe sandbox="allow-scripts">`. This means:

| Capability | Available |
|---|---|
| DOM manipulation | ✅ |
| `setTimeout` / `setInterval` | ✅ |
| `fetch` / `XMLHttpRequest` | ✅ |
| `localStorage` / `sessionStorage` | ❌ blocked |
| `document.cookie` | ❌ blocked |
| Access to parent page DOM | ❌ blocked |
| `window.top` navigation | ❌ blocked |
| Inline `<form>` submission | ❌ blocked |

> **Note:** `fetch` works but is subject to CORS on the target server.

---

## Patterns

### Rendering HTML

```js
var widget = {
  mount: function(root, props) {
    root.innerHTML = '<h2>' + (props.title || 'Hello') + '</h2>';
  }
};
```

### Keeping state between updates

```js
var widget = {
  _count: 0,

  mount: function(root, props) {
    this._count = props.start || 0;
    this._root = root;
    this._render();
  },

  _render: function() {
    this._root.innerHTML =
      '<button id="btn" style="padding:8px 16px;font-size:16px">Count: ' + this._count + '</button>';
    this._root.querySelector('#btn').onclick = function() {
      widget._count++;
      widget._render();
    };
  },

  update: function(props) {
    this._count = props.start || 0;
    this._render();
  }
};
```

### Using a timer

```js
var widget = {
  _timer: null,

  mount: function(root, props) {
    this._root = root;
    var interval = (props.interval || 1) * 1000;
    this._tick();
    this._timer = setInterval(function() { widget._tick(); }, interval);
  },

  _tick: function() {
    this._root.innerHTML =
      '<div style="font-size:32px;text-align:center;padding-top:20px">' +
        new Date().toLocaleTimeString() +
      '</div>';
  },

  unmount: function() {
    clearInterval(this._timer);
  }
};
```

### Fetching data

```js
var widget = {
  mount: function(root, props) {
    root.textContent = 'Loading…';
    fetch(props.url || 'https://api.github.com/zen')
      .then(function(r) { return r.text(); })
      .then(function(text) {
        root.innerHTML =
          '<p style="padding:16px;font-style:italic;color:#374151">"' + text + '"</p>';
      })
      .catch(function(err) {
        root.textContent = 'Error: ' + err.message;
      });
  }
};
```

---

## Cross-Widget Communication

Widgets can fire events and read each other's last output. This enables patterns like: Widget 1 has a filter dropdown → Widget 2 shows filtered results.

### Firing an event (Widget 1)

Call `window.parent.postMessage` with `type: 'event'` and any `payload`:

```js
window.parent.postMessage({
  type: 'event',
  payload: { selected: 'Red' }
}, '*');
```

The dashboard stores this payload under the widget's id in `widgetOutputs`.

### Reading another widget's output (Widget 2)

Every widget receives `props._outputs` — a map of all widgets' last event payloads, keyed by widget id.

```js
update: function(props) {
  var outputs = props._outputs || {};
  var val = outputs['w3'] && outputs['w3'].selected; // 'w3' = Widget 1's id
  // use val to filter or refresh
}
```

Widget ids are shown in the browser URL or you can inspect the schema. They follow the pattern `w1`, `w2`, `w3`, etc.

### How updates flow

```
User clicks Widget 1
  → widget fires postMessage { type: 'event', payload }
  → dashboard stores payload in widgetOutputs['w1']
  → ALL AI widgets receive update() with new props._outputs
  → Widget 2's update() runs with props._outputs['w1'].selected
```

`update` is called automatically — no polling or manual wiring needed.

### Example: Source Widget ID prop

Widget 2 can expose a `sourceWidgetId` inspector field so the user can configure which widget to listen to, without hardcoding the id:

```js
var sourceId = props.sourceWidgetId || '';
var filter = props._outputs[sourceId] && props._outputs[sourceId].selected;
```

---

## Error Handling

If your code throws during `load`, `mount`, or `update`, the widget displays a red error overlay inside the cell showing the error message. Fix the code in the inspector and the widget will reload automatically.

Common mistakes:

- Reading `props.something` when the prop is not set → guard with `|| default`
- Using `update(root, props)` — `update` only receives `props`, not `root`
- Forgetting `var widget =` — the runtime looks for this variable by name
- Using ES6 syntax (`const`, `=>`, template literals) in older environments — these work fine in modern browsers but avoid them if you need broad compatibility

---

## Full Example — Select Dropdown

```js
var widget = {
  mount: function(root, props) {
    var options = (props.options || 'Option A,Option B,Option C').split(',');
    var label = props.label || 'Select';

    root.innerHTML =
      '<div style="padding:16px;display:flex;flex-direction:column;gap:10px;font-family:system-ui">' +
        '<label style="font-size:11px;font-weight:600;color:#6b7280;text-transform:uppercase">' + label + '</label>' +
        '<select id="sel" style="padding:8px;border:1px solid #d1d5db;border-radius:6px;font-size:14px">' +
          options.map(function(o) {
            var v = o.trim();
            return '<option>' + v + '</option>';
          }).join('') +
        '</select>' +
        '<p id="out" style="margin:0;font-size:13px;color:#374151">Selected: <strong>' + options[0].trim() + '</strong></p>' +
      '</div>';

    root.querySelector('#sel').addEventListener('change', function(e) {
      root.querySelector('#out').innerHTML = 'Selected: <strong>' + e.target.value + '</strong>';
    });
  },

  update: function(props) {
    this.mount(document.getElementById('root'), props);
  }
};
```

---

## Demo Files

Ready-to-paste examples are in `frontend/public/`:

| File | Description |
|---|---|
| `demo-select-widget.js` | Select dropdown — fires `event` with `{ selected }` on change |
| `demo-filtered-list.js` | Filtered list — reads `props._outputs[sourceWidgetId].selected` to filter |

To load one: open the file, copy the full contents, paste into the **Widget Code (JS)** field in the inspector.
