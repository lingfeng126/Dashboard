import { registry } from '@/core/registry'
import { textWidgetDefinition } from './TextWidget'
import { metricWidgetDefinition } from './MetricWidget'
import { aiWidgetDefinition } from './AiWidget'

registry.register(textWidgetDefinition)
registry.register(metricWidgetDefinition)
registry.register(aiWidgetDefinition)
