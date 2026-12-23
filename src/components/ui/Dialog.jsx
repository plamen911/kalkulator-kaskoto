import { useEffect, useRef } from 'react'
import { IconX } from '@tabler/icons-react'

// A native <dialog>: the browser keeps the focus inside and closes it with Escape.
// `bare` leaves the title and the close button to the content.
export default ({ title, onClose, bare = false, children }) => {
  const dialog = useRef(null)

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
      aria-label={title}
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      onClick={event => event.target === dialog.current && onClose()}
      className="m-auto max-h-[calc(100%-1rem)] w-[calc(100%-1rem)] max-w-[500px] overflow-y-auto rounded-2xl bg-white p-0 leading-normal text-[#212529] shadow-[0_12px_45px_rgba(0,0,0,.22)] backdrop:bg-black/50"
    >
      {!bare && (
        <div className="flex items-start justify-between gap-2 px-6 pt-5">
          <h3 className="min-w-0 break-words text-lg font-bold text-primary">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Затвори" className="-mr-2 shrink-0 rounded-full p-1 text-[#6c757d] hover:bg-black/5">
            <IconX size={24} aria-hidden="true"/>
          </button>
        </div>
      )}
      <div className={`px-6 pb-6 [overflow-wrap:anywhere] ${bare ? 'pt-6' : 'pt-3'}`}>{children}</div>
    </dialog>
  )
}
