// Widget 2 — reads props._outputs to filter its list based on another widget's selection.
//
// Setup:
//  1. Add Widget 1 (demo-select-widget.js) to the canvas — note its widget id (e.g. "w3")
//  2. Add this widget and set the "Source Widget ID" prop to that id (e.g. "w3")
//  3. Selecting an option in Widget 1 will filter this list in real time

var ALL_ITEMS = ['Red apple', 'Red car', 'Green tree', 'Green frog', 'Blue sky', 'Blue ocean'];

var widget = {
  mount: function(root, props) {
    this._root = root;
    this._render(props);
  },

  update: function(props) {
    this._render(props);
  },

  _render: function(props) {
    var sourceId = props.sourceWidgetId || '';
    var outputs = props._outputs || {};
    var sourceOutput = sourceId ? outputs[sourceId] : null;
    var filter = (sourceOutput && sourceOutput.selected) ? sourceOutput.selected : '';

    var items = filter
      ? ALL_ITEMS.filter(function(item) {
          return item.toLowerCase().indexOf(filter.toLowerCase()) !== -1;
        })
      : ALL_ITEMS;

    var html =
      '<div style="padding:16px;font-family:system-ui;height:100%;box-sizing:border-box;overflow:auto">' +
        '<p style="margin:0 0 10px;font-size:11px;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:.05em">' +
          (filter ? 'Filtered by: ' + filter : 'All items') +
        '</p>' +
        '<ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px">' +
          (items.length
            ? items.map(function(item) {
                return '<li style="padding:8px 10px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:6px;font-size:13px;color:#111827">' + item + '</li>';
              }).join('')
            : '<li style="color:#9ca3af;font-size:13px">No matches</li>'
          ) +
        '</ul>' +
      '</div>';

    this._root.innerHTML = html;
  }
};
