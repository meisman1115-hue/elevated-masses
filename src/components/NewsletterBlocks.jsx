import { Link } from 'react-router-dom'

const linkClass = 'font-medium text-green underline decoration-green/40 underline-offset-2 transition-colors hover:text-green-soft hover:decoration-green'

function isExternal(href) {
  return /^https?:\/\//i.test(href)
}

function InlineLink({ href, children }) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
        {children}
      </a>
    )
  }
  return (
    <Link to={href} className={linkClass}>
      {children}
    </Link>
  )
}

function renderPart(part, key) {
  if (typeof part === 'string') return <span key={key}>{part}</span>
  if (part?.href) {
    return (
      <InlineLink key={key} href={part.href}>
        {part.text}
      </InlineLink>
    )
  }
  if (part?.bold) {
    return (
      <strong key={key} className="font-600 text-fg">
        {part.text}
      </strong>
    )
  }
  return <span key={key}>{part?.text ?? ''}</span>
}

export function RichText({ text, parts }) {
  if (parts?.length) {
    return <>{parts.map((part, i) => renderPart(part, i))}</>
  }
  return text
}

function ListItem({ item }) {
  if (typeof item === 'string') {
    return item
  }
  if (item.lead) {
    return (
      <>
        <strong className="font-600 text-fg">{item.lead}</strong>
        {item.parts?.length || item.text ? (
          <>
            {' '}
            <RichText text={item.text} parts={item.parts} />
          </>
        ) : null}
      </>
    )
  }
  return <RichText text={item.text} parts={item.parts} />
}

function Block({ block }) {
  switch (block.type) {
    case 'h2':
      return <h2 className="mt-10 text-2xl font-700 text-fg">{block.text}</h2>
    case 'p':
      return (
        <p className="mt-4 break-words leading-relaxed text-muted">
          <RichText text={block.text} parts={block.parts} />
        </p>
      )
    case 'ul':
      return (
        <ul className="mt-4 space-y-2">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3 text-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green" aria-hidden="true" />
              <span className="min-w-0 break-words leading-relaxed">
                <ListItem item={item} />
              </span>
            </li>
          ))}
        </ul>
      )
    case 'note':
      return (
        <p className="mt-4 break-words text-sm italic leading-relaxed text-muted">
          <RichText text={block.text} parts={block.parts} />
        </p>
      )
    default:
      return null
  }
}

export default function NewsletterBlocks({ blocks }) {
  return (
    <>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </>
  )
}
