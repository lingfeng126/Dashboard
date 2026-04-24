// Widget 1 — fires an event when the selection changes.
// Other widgets can read props._outputs['<this-widget-id>'].selected

var widget = {
  mount: function(root, props) {
    var options = (props.options || 'Red,Green,Blue').split(',');
    var label = props.label || 'Choose an option';

    root.innerHTML =
      '<div style="padding:16px;font-family:system-ui;height:100%;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">' +
        '<label style="font-size:12px;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:.05em">' + label + '</label>' +
        '<select id="sel" style="padding:8px 10px;border:1px solid #d1d5db;border-radius:6px;font-size:14px;color:#111827;background:#fff;cursor:pointer">' +
          options.map(function(o) {
            var v = o.trim();
            return '<option value="' + v + '">' + v + '</option>';
          }).join('') +
        '</select>' +
        '<p id="out" style="font-size:13px;color:#4b5563;margin:0">Selected: <strong>' + options[0].trim() + '</strong></p>' +
      '</div>';

    // Fire initial selection so Widget 2 has a value from the start
    window.parent.postMessage({ type: 'event', payload: { selected: options[0].trim() } }, '*');

    root.querySelector('#sel').addEventListener('change', function(e) {
      var val = e.target.value;
      root.querySelector('#out').innerHTML = 'Selected: <strong>' + val + '</strong>';
      // Broadcast selection to the dashboard
      window.parent.postMessage({ type: 'event', payload: { selected: val } }, '*');
    });
  },

  update: function(props) {
    this.mount(document.getElementById('root'), props);
  }
};
