import { useEffect, useId, useRef } from 'react'
import { Close } from './icons'

// The window of the home insurance calculator (InfoModal), as a native <dialog>: the browser keeps the
// focus inside and closes it with Escape.
export default ({ title, onClose, children }) => {
  const dialog = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    const opener = document.activeElement
    element.showModal()
    return () => {
      element.close()
      opener?.focus({ preventScroll: true }) // the browser cannot: the window is already off the page
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      onClick={event => event.target === dialog.current && onClose()}
      className="m-auto w-[calc(100%-32px)] max-w-[600px] max-h-[80vh] overflow-y-auto rounded-[14px] bg-white p-0 text-[#222] shadow-[0_8px_32px_rgba(0,0,0,0.18)] backdrop:bg-black/50"
    >
      <div className="mb-2 flex items-center justify-between border-b border-[#f0f0f0] px-6 pt-5">
        <h3 id={titleId} className="break-words text-lg font-semibold leading-[1.4] text-[#1a1a1a]">{title}</h3>
        <button type="button" onClick={onClose} aria-label="Затвори" className="ml-2 shrink-0 rounded-full p-1 text-[#888] hover:bg-black/5">
          <Close className="h-6 w-6"/>
        </button>
      </div>
      <div className="px-6 pb-6 pt-4 text-[15px] leading-[1.7] [overflow-wrap:anywhere]">{children}</div>
    </dialog>
  )
}
