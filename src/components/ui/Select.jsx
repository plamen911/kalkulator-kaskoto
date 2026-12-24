import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const EDGE = 16 // the list never comes closer than this to the edge of the screen
const SHRUNK = { opacity: 0, transform: 'scale(.75, .5625)' }
const FULL = { opacity: 1, transform: 'none' }

const animate = (list, frames) => list.animate(frames, {
  duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220,
  easing: 'cubic-bezier(.4, 0, .2, 1)',
  fill: 'both',
})

// Without spaces, so that typing 3579 finds „3 579,04 €“
const searchable = text => text.replace(/\s/g, '').toLowerCase()

// A dropdown with the look and behaviour of the one on daike.eu/imushtestvo (MUI Select).
// `options` is [{ value, label }]; the text of the label element `labelId` is its name.
export default ({ id, labelId, value, onChange, options, placeholder, ...props }) => {
  const [open, setOpen] = useState(false)
  const button = useRef(null)
  const list = useRef(null)
  const typed = useRef({ text: '', time: 0 })

  const selectedIndex = options.findIndex(option => option.value === value)
  const selected = options[selectedIndex]

  const place = () => {
    const field = button.current.getBoundingClientRect()
    const { style } = list.current
    style.minWidth = `${field.width}px`
    const { offsetWidth: width, offsetHeight: height } = list.current
    const left = Math.max(EDGE, Math.min(field.left + (field.width - width) / 2, window.innerWidth - EDGE - width))
    const top = Math.max(EDGE, Math.min(field.bottom, window.innerHeight - EDGE - height))
    style.left = `${left}px`
    style.top = `${top}px`
    style.transformOrigin = `50% ${field.bottom - top}px`
  }

  useLayoutEffect(() => {
    if (!open) return
    const { style } = document.body
    const before = { overflow: style.overflow, paddingRight: style.paddingRight }
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    style.overflow = 'hidden'
    if (scrollbar > 0) style.paddingRight = `${scrollbar}px`

    place()
    list.current.children[Math.max(selectedIndex, 0)]?.focus()
    animate(list.current, [SHRUNK, FULL])
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('resize', place)
      Object.assign(style, before)
    }
  }, [open])

  // The list fades out as a copy, so that the page can be used at once.
  const close = () => {
    const copy = list.current.cloneNode(true)
    copy.removeAttribute('id')
    copy.removeAttribute('role')
    copy.setAttribute('aria-hidden', 'true')
    copy.inert = true
    document.body.append(copy)
    copy.scrollTop = list.current.scrollTop
    animate(copy, [FULL, SHRUNK]).finished.finally(() => copy.remove())
    setOpen(false)
    button.current.focus({ preventScroll: true })
  }

  const choose = option => {
    close()
    if (option.value !== value) onChange(option.value)
  }

  const search = key => {
    const now = Date.now()
    typed.current = { text: (now - typed.current.time > 500 ? '' : typed.current.text) + key.toLowerCase(), time: now }
    return options.findIndex(option => searchable(option.label).startsWith(typed.current.text))
  }

  const onListKeyDown = event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const items = [...list.current.children]
    const current = items.indexOf(document.activeElement)
    const last = items.length - 1
    const { key } = event
    let target = -1

    if (key === 'ArrowDown') target = current === last ? 0 : current + 1
    else if (key === 'ArrowUp') target = current <= 0 ? last : current - 1
    else if (key === 'Home') target = 0
    else if (key === 'End') target = last
    else if (key === 'Escape' || key === 'Tab') close()
    else if (key === 'Enter' || key === ' ') options[current] && choose(options[current])
    else if (key.length === 1) target = search(key)
    else return

    event.preventDefault()
    items[target]?.focus()
  }

  const onButtonKeyDown = event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    setOpen(true)
  }

  return (
    <>
      <button type="button" ref={button} id={id} role="combobox" aria-haspopup="listbox" aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined} aria-labelledby={`${labelId} ${id}`} aria-required="true"
        onClick={() => setOpen(true)} onKeyDown={onButtonKeyDown} className="select" {...props}>
        <span className={`block truncate ${selected ? 'font-bold text-primary' : ''}`}>{selected?.label ?? placeholder}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="select-arrow"><path d="m7 10 5 5 5-5z"/></svg>
      </button>
      {open && createPortal(
        <>
          <div className="fixed inset-0 z-40" onClick={close}/>
          <ul ref={list} id={`${id}-list`} role="listbox" aria-labelledby={labelId} onKeyDown={onListKeyDown} className="select-list">
            {options.map(option => (
              <li key={option.value} role="option" tabIndex={-1} aria-selected={option === selected}
                onClick={() => choose(option)} className="select-option">
                {option.label}
              </li>
            ))}
          </ul>
        </>,
        document.body,
      )}
    </>
  )
}
