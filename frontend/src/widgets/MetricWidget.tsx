import type { WidgetDefinition } from '@/core/types'

interface MetricProps {
  label?: string
  value?: number | string
  unit?: string
  trend?: 'up' | 'down' | 'flat'
}

const trendIcon: Record<string, string> = { up: '↑', down: '↓', flat: '→' }
const trendColor: Record<string, string> = {
  up: 'text-green-500',
  down: 'text-red-500',
  flat: 'text-gray-400',
}

function MetricWidget({ label, value, unit, trend }: MetricProps) {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-1">
      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className="text-4xl font-bold text-gray-900">{value ?? '—'}</span>
        {unit && <span className="text-lg text-gray-500">{unit}</span>}
        {trend && <span className={`text-lg ${trendColor[trend] ?? ''}`}>{trendIcon[trend]}</span>}
      </div>
    </div>
  )
}

export const metricWidgetDefinition: WidgetDefinition = {
  type: 'metric',
  name: 'Metric',
  render: (props) => <MetricWidget {...(props as MetricProps)} />,
  configSchema: {
    type: 'object',
    properties: {
      label: { type: 'string', title: 'Label', default: 'Metric' },
      value: { type: 'number', title: 'Value', default: 0 },
      unit:  { type: 'string', title: 'Unit', default: '' },
      trend: {
        type: 'string',
        title: 'Trend',
        enum: ['', 'up', 'down', 'flat'],
        default: '',
      },
    },
    required: ['label'],
  },
  defaultProps: {
    label: 'Metric',
    value: 0,
    unit: '',
    trend: '',
  },
}
