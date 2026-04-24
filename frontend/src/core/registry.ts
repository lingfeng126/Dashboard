import type { WidgetDefinition } from './types'

class WidgetRegistry {
  private widgets = new Map<string, WidgetDefinition>()

  register(widget: WidgetDefinition) {
    this.widgets.set(widget.type, widget)
  }

  get(type: string): WidgetDefinition | undefined {
    return this.widgets.get(type)
  }

  list(): WidgetDefinition[] {
    return Array.from(this.widgets.values())
  }
}

export const registry = new WidgetRegistry()
