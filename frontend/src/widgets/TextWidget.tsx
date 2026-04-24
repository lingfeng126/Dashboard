import type { WidgetDefinition } from '@/core/types'

interface TextProps {
  title?: string
  content?: string
}

function TextWidget({ title, content }: TextProps) {
  return (
    <div className="h-full flex flex-col gap-2 p-1">
      {title && <h3 className="text-sm font-semibold text-gray-800 truncate">{title}</h3>}
      <p className="text-sm text-gray-600 flex-1 overflow-auto whitespace-pre-wrap">{content}</p>
    </div>
  )
}

export const textWidgetDefinition: WidgetDefinition = {
  type: 'text',
  name: 'Text',
  render: (props) => <TextWidget {...(props as TextProps)} />,
  configSchema: {
    type: 'object',
    properties: {
      title: { type: 'string', title: 'Title', default: 'Note' },
      content: { type: 'string', title: 'Content', multiline: true, default: 'Enter text here...' },
    },
    required: ['title'],
  },
  defaultProps: {
    title: 'Note',
    content: 'Enter text here...',
  },
}
