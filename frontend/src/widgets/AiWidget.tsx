import type { WidgetDefinition } from '@/core/types'
import { IframeWidgetHost } from './IframeWidgetHost'

const DEFAULT_CODE = `var widget = {
  // mount(root, props) — called once when the widget is placed
  mount: function(root, props) {
    root.innerHTML = '<div style="padding:16px;font-family:system-ui">' +
      '<h3 style="margin:0 0 8px;font-size:14px">' + (props.title || 'AI Widget') + '</h3>' +
      '<p style="margin:0;font-size:12px;color:#6b7280">Edit the code in the inspector to customise this widget.</p>' +
    '</div>';
  },
  // update(props) — called when props change; root is NOT passed
  update: function(props) {
    this.mount(document.getElementById('root'), props);
  }
};`

export const aiWidgetDefinition: WidgetDefinition = {
  type: 'ai',
  name: 'AI Widget',
  render: (props) => <IframeWidgetHost props={props} />,
  configSchema: {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        title: 'Title',
        default: 'My Widget',
      },
      code: {
        type: 'string',
        title: 'Widget Code (JS)',
        description: 'Assign a { mount(root, props), update?, unmount? } object to `var widget`.',
        multiline: true,
        default: DEFAULT_CODE,
      },
    },
  },
  defaultProps: {
    title: 'My Widget',
    code: DEFAULT_CODE,
  },
}
