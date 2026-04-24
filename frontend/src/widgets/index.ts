import { registry } from '@/core/registry'
import { textWidgetDefinition } from './TextWidget'
import { metricWidgetDefinition } from './MetricWidget'

registry.register(textWidgetDefinition)
registry.register(metricWidgetDefinition)
