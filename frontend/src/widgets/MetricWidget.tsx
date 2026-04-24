import type { WidgetDefinition } from '@/core/types'

interface MetricProps {
  label?: string
  value?: number | string
  unit?: string
}

function MetricWidget({ label, value, unit }: MetricProps) {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-1">
      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className="text-4xl font-bold text-gray-900">{value ?? '—'}</span>
        {unit && <span className="text-lg text-gray-500">{unit}</span>}
      </div>
    </div>
  )
}

export const metricWidgetDefinition: WidgetDefinition = {
  type: 'metric',
  name: 'Metric',
  render: (props) => <MetricWidget {...(props as MetricProps)} />,
  configSchema: {
    label: { type: 'string', label: 'Label', default: 'Metric' },
    value: { type: 'number', label: 'Value', default: 0 },
    unit: { type: 'string', label: 'Unit', default: '' },
  },
  defaultProps: {
    label: 'Metric',
    value: 0,
    unit: '',
  },
}
