import { useState } from 'react'
import Dialog from './Dialog'
import { Eye } from './icons'

export default ({ title, children }) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center touch-manipulation text-primary active:opacity-70"
        aria-label={`Виж подробности за „${title}“`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Eye className="h-5 w-5"/>
      </button>
      {open && <Dialog title={title} onClose={() => setOpen(false)}>{children}</Dialog>}
    </>
  )
}
