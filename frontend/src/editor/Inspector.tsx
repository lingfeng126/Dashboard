import { useDashboardStore } from '@/store/dashboardStore'
import { registry } from '@/core/registry'
import type { JSONSchemaProperty } from '@/core/types'

function FieldInput({
  fieldKey,
  field,
  value,
  required,
  onChange,
}: {
  fieldKey: string
  field: JSONSchemaProperty
  value: unknown
  required: boolean
  onChange: (val: unknown) => void
}) {
  const isEmpty = value === '' || value === null || value === undefined
  const showError = required && isEmpty

  const baseClass =
    'border rounded px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-blue-400 ' +
    (showError ? 'border-red-400' : 'border-gray-200')

  if (field.type === 'boolean') {
    return (
      <input
        type="checkbox"
        checked={Boolean(value)}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-blue-500"
      />
    )
  }

  if (field.enum) {
    return (
      <select
        value={value as string ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className={baseClass}
      >
        {field.enum.map((opt) => (
          <option key={opt} value={opt}>
            {opt === '' ? '— none —' : opt}
          </option>
        ))}
      </select>
    )
  }

  if (field.type === 'number' || field.type === 'integer') {
    return (
      <input
        type="number"
        value={value as number ?? 0}
        min={field.minimum}
        max={field.maximum}
        onChange={(e) => onChange(Number(e.target.value))}
        className={baseClass}
      />
    )
  }

  // string — multiline or single line
  if (field.multiline) {
    return (
      <textarea
        value={value as string ?? ''}
        rows={fieldKey === 'code' ? 10 : 4}
        onChange={(e) => onChange(e.target.value)}
        className={`${baseClass} resize-y font-mono text-xs`}
      />
    )
  }

  return (
    <input
      type="text"
      value={value as string ?? ''}
      onChange={(e) => onChange(e.target.value)}
      className={baseClass}
    />
  )
}

export function Inspector() {
  const { schema, selectedWidgetId, updateProps } = useDashboardStore()

  if (!selectedWidgetId) {
    return (
      <aside className="w-60 border-l border-gray-200 bg-white p-3 shrink-0">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Inspector
        </h2>
        <p className="text-xs text-gray-400">Select a widget to configure it.</p>
      </aside>
    )
  }

  const component = schema.components[selectedWidgetId]
  if (!component) return null
  const def = registry.get(component.type)
  if (!def) return null

  const { properties, required = [] } = def.configSchema

  return (
    <aside className="w-60 border-l border-gray-200 bg-white p-3 shrink-0 overflow-y-auto">
      <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        {def.name}
      </h2>

      <div className="flex flex-col gap-4">
        {Object.entries(properties).map(([key, field]) => {
          const value = component.props[key]
          const isRequired = required.includes(key)

          return (
            <label key={key} className="flex flex-col gap-1">
              <span className="text-xs text-gray-500 flex items-center gap-1">
                {field.title}
                {isRequired && <span className="text-red-400">*</span>}
              </span>
              {field.description && (
                <span className="text-xs text-gray-400 italic">{field.description}</span>
              )}
              <FieldInput
                fieldKey={key}
                field={field}
                value={value}
                required={isRequired}
                onChange={(val) => updateProps(selectedWidgetId, { [key]: val })}
              />
            </label>
          )
        })}
      </div>
    </aside>
  )
}
