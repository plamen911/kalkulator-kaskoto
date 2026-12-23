import { useState } from 'react'
import Dialog from './Dialog'
import { CircleInfo } from './icons'

export default ({ title, children }) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* 44px to tap; the negative margins keep the line as high as the text */}
      <button
        type="button"
        className="-my-3 -ml-2.5 inline-flex h-11 w-11 items-center justify-center align-middle touch-manipulation text-primary"
        aria-label={`Виж подробности за „${title}“`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <CircleInfo/>
      </button>
      {open && <Dialog title={title} onClose={() => setOpen(false)}>{children}</Dialog>}
    </>
  )
}
