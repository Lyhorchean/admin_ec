const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'ul',
  'ol',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
  'a',
  'div',
  'span'
])

const BLOCK_TAGS = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'li'])

function isSafeHref(href) {
  if (!href) return false
  const value = href.trim().toLowerCase()
  return (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('mailto:') ||
    value.startsWith('tel:') ||
    value.startsWith('/') ||
    value.startsWith('#')
  )
}

function appendSanitizedChildren(sourceNode, targetNode, doc) {
  sourceNode.childNodes.forEach((child) => {
    const sanitized = sanitizeNode(child, doc)
    if (!sanitized) return
    targetNode.appendChild(sanitized)
  })
}

function sanitizeNode(node, doc) {
  if (node.nodeType === Node.TEXT_NODE) {
    return doc.createTextNode(node.textContent || '')
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null
  }

  const tagName = node.nodeName.toLowerCase()
  if (!ALLOWED_TAGS.has(tagName)) {
    const fragment = doc.createDocumentFragment()
    appendSanitizedChildren(node, fragment, doc)
    return fragment
  }

  const element = doc.createElement(tagName)
  if (tagName === 'a') {
    const href = node.getAttribute('href') || ''
    if (isSafeHref(href)) {
      element.setAttribute('href', href)
      element.setAttribute('target', '_blank')
      element.setAttribute('rel', 'noopener noreferrer')
    }
  }

  appendSanitizedChildren(node, element, doc)
  return element
}

function hasTagMarkup(value) {
  return /<\/?[a-z][\s\S]*>/i.test(value)
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function plainTextToHtml(value) {
  const trimmed = String(value || '').trim()
  if (!trimmed) return ''
  return trimmed
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('')
}

function cleanOutputHtml(value) {
  return value
    .replace(/<p><br><\/p>/gi, '')
    .replace(/<div><br><\/div>/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function sanitizeRichTextHtml(value) {
  if (typeof value !== 'string') return ''
  const input = value.trim()
  if (!input) return ''

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return cleanOutputHtml(input)
  }

  const parser = new DOMParser()
  const parsed = parser.parseFromString(`<div>${input}</div>`, 'text/html')
  const outputDoc = document.implementation.createHTMLDocument('')
  const wrapper = outputDoc.createElement('div')
  appendSanitizedChildren(parsed.body, wrapper, outputDoc)
  return cleanOutputHtml(wrapper.innerHTML)
}

export function normalizeEditorHtml(value) {
  if (typeof value !== 'string') return ''
  const input = value.trim()
  if (!input) return ''
  return sanitizeRichTextHtml(hasTagMarkup(input) ? input : plainTextToHtml(input))
}

export function hasMeaningfulRichText(value) {
  const sanitized = sanitizeRichTextHtml(value)
  if (!sanitized) return false

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return sanitized.length > 0
  }

  const parser = new DOMParser()
  const parsed = parser.parseFromString(`<div>${sanitized}</div>`, 'text/html')
  const text = (parsed.body.textContent || '').trim()
  if (text.length > 0) return true
  return parsed.body.querySelector('br, li, p, div, h1, h2, h3, h4, h5, h6, blockquote') !== null
}

export function getRichTextDisplayHtml(value) {
  const normalized = normalizeEditorHtml(value)
  return hasMeaningfulRichText(normalized) ? normalized : ''
}

export const richTextDisplaySx = {
  color: '#475569',
  lineHeight: 1.8,
  '& p': { m: 0, mb: 1.1 },
  '& p:last-of-type': { mb: 0 },
  '& ul, & ol': { pl: 3, m: 0, mb: 1.1 },
  '& li': { mb: 0.5 },
  '& li:last-child': { mb: 0 },
  '& h1, & h2, & h3, & h4, & h5, & h6': { m: 0, mb: 0.8, color: '#0f172a' },
  '& blockquote': {
    m: 0,
    mb: 1.1,
    pl: 1.5,
    borderLeft: '3px solid #cbd5e1',
    color: '#334155'
  },
  '& a': { color: '#0f766e', textDecorationColor: 'rgba(15,118,110,0.35)' }
}

export const richTextEditorSx = {
  '& p': { m: 0, mb: 1.1 },
  '& p:last-of-type': { mb: 0 },
  '& ul, & ol': { pl: 3, m: 0, mb: 1.1 },
  '& li': { mb: 0.5 },
  '& li:last-child': { mb: 0 },
  '& h1, & h2, & h3': { m: 0, mb: 0.8, color: '#0f172a' },
  '& blockquote': {
    m: 0,
    mb: 1.1,
    pl: 1.5,
    borderLeft: '3px solid #cbd5e1',
    color: '#334155'
  },
  '& a': { color: '#0f766e', textDecorationColor: 'rgba(15,118,110,0.35)' },
  '&:focus': { outline: 'none' },
  '&:empty:before': {
    content: '"Write product details..."',
    color: 'text.disabled'
  }
}

export function alignForExecCommand(value) {
  if (value === 'justify') return 'full'
  return value
}

export function formatForExecCommand(value) {
  if (value === 'paragraph') return '<p>'
  if (BLOCK_TAGS.has(value)) return `<${value}>`
  return '<p>'
}
