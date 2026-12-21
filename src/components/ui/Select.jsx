import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const GAP = 2 // between the field and the list
const EDGE = 16 // between the list and the edge of the screen

// "7 500,00 €" is found by typing 7500
const searchable = text => text.replace(/\s/g, '').toLowerCase()

// The dropdown of the home insurance calculator („Обект и допълнения“), without Material UI.
// `options` is [{ value, label }]. The focus stays on the button; the list is drawn in <body>,
// because the card cuts off what goes past its edge.
export default ({ id, labelId, value, onChange, options, placeholder, error, describedBy }) => {
  const button = useRef(null)
  const list = useRef(null)
  const typed = useRef({ text: '', at: 0 })
  const [place, setPlace] = useState(null) // where the list is, or null when closed
  const [active, setActive] = useState(-1)

  const open = place !== null
  const selected = options.findIndex(option => String(option.value) === String(value))

  const findPlace = () => {
    const { left, top, bottom, width } = button.current.getBoundingClientRect()
    const below = window.innerHeight - bottom - GAP - EDGE
    const above = top - GAP - EDGE
    const wanted = Math.min(440, options.length * 46 + 16)
    const upwards = below < wanted && above > below
    return {
      left,
      width,
      maxHeight: Math.min(440, upwards ? above : below),
      ...(upwards ? { bottom: window.innerHeight - top + GAP } : { top: bottom + GAP }),
    }
  }
  const openList = activeOption => {
    button.current.focus({ preventScroll: true }) // Safari does not focus a clicked button
    setPlace(findPlace())
    setActive(activeOption)
  }
  const close = () => setPlace(null)
  const choose = index => {
    if (options[index]) onChange(options[index].value)
    close()
  }

  // The list does not follow the page, so the page cannot be scrolled while it is open. The padding
  // takes the place of the scrollbar, so nothing shifts.
  useLayoutEffect(() => {
    if (!open) return
    const { documentElement: html, body } = document
    const scrollbar = window.innerWidth - html.clientWidth
    html.style.overflow = 'hidden'
    body.style.paddingRight = `${scrollbar}px`
    // Not close: a phone's keyboard that slides away changes the size too
    const follow = () => setPlace(findPlace())
    window.addEventListener('resize', follow)
    return () => {
      html.style.overflow = ''
      body.style.paddingRight = ''
      window.removeEventListener('resize', follow)
    }
  }, [open])

  useLayoutEffect(() => {
    const option = open && list.current?.children[active]
    if (!option) return
    const { offsetTop, offsetHeight } = option
    if (offsetTop < list.current.scrollTop) list.current.scrollTop = offsetTop
    else if (offsetTop + offsetHeight > list.current.scrollTop + list.current.clientHeight) {
      list.current.scrollTop = offsetTop + offsetHeight - list.current.clientHeight
    }
  }, [open, active])

  const findTyped = key => {
    const now = Date.now()
    typed.current = { text: (now - typed.current.at < 800 ? typed.current.text : '') + key.toLowerCase(), at: now }
    return options.findIndex(option => searchable(option.label).startsWith(typed.current.text))
  }

  const onKeyDown = event => {
    const { key } = event
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const last = options.length - 1
    const isLetter = key.length === 1 && key !== ' '

    if (isLetter) {
      const found = findTyped(key)
      if (found === -1) return
      open ? setActive(found) : openList(found)
    } else if (!open) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) return
      openList(Math.max(selected, 0))
    } else if (key === 'ArrowDown') setActive(Math.min(active + 1, last))
    else if (key === 'ArrowUp') setActive(Math.max(active - 1, 0))
    else if (key === 'Home') setActive(0)
    else if (key === 'End') setActive(last)
    else if (key === 'Enter' || key === ' ') choose(active)
    else if (key === 'Escape') close()
    else if (key === 'Tab') return close()
    else return
    event.preventDefault()
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
        aria-labelledby={`${labelId} ${id}`}
        aria-required="true"
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onClick={() => (open ? close() : openList(selected))}
        onKeyDown={onKeyDown}
        // Firefox clicks a button when Space is released, which would close the list again
        onKeyUp={event => event.key === ' ' && event.preventDefault()}
        className={`relative block w-full rounded-md bg-white py-3 pl-3 pr-10 text-left text-base leading-snug text-black/[.87] outline outline-1 -outline-offset-1 touch-manipulation focus:outline-2 focus:-outline-offset-2 ${
          error ? 'outline-red-600 ring-2 ring-red-300' : `outline-black/[.23] hover:outline-black/[.87] focus:outline-[#1976d2] ${open ? '!outline-2 !-outline-offset-2 !outline-[#1976d2]' : ''}`
        }`}
      >
        <span className={selected >= 0 ? 'block font-bold text-primary' : 'block'}>{options[selected]?.label ?? placeholder}</span>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
          className={`pointer-events-none absolute right-[7px] top-1/2 h-6 w-6 -translate-y-1/2 text-black/[.54] ${open ? 'rotate-180' : ''}`}>
          <path d="M7 10l5 5 5-5z"/>
        </svg>
      </button>

      {open && createPortal(
        <>
          <div className="fixed inset-0 z-40" onClick={close}/>
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-labelledby={labelId}
            style={place}
            className="select-list fixed z-50 overflow-y-auto overscroll-contain rounded bg-white py-2 text-base text-black/[.87]"
          >
            {options.map((option, index) => (
              <li
                key={option.value}
                id={`${id}-${index}`}
                role="option"
                aria-selected={index === selected}
                // Keeps the focus on the button
                onMouseDown={event => event.preventDefault()}
                onClick={() => choose(index)}
                className={`cursor-pointer px-4 py-3 leading-[1.4] ${
                  index === selected ? 'bg-[#f8edf0] font-bold text-primary' : `font-semibold ${index === active ? 'bg-black/[.12]' : 'hover:bg-black/[.04]'}`
                } ${index === selected && index === active ? 'ring-1 ring-inset ring-primary/40' : ''}`}
              >
                {option.label}
              </li>
            ))}
          </ul>
        </>,
        document.body
      )}
    </>
  )
}
