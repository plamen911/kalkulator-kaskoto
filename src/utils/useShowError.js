import { useEffect, useRef, useState } from 'react'

// Takes the client to the first field with an error: on a phone it is often off the screen.
// Call showError() together with setErrors(); a later change of the errors moves nothing.
export default () => {
  const form = useRef(null)
  const [request, setRequest] = useState(0)

  useEffect(() => {
    const field = request > 0 && form.current?.querySelector('[aria-invalid="true"]')
    if (!field) return
    field.focus({ preventScroll: true })
    field.scrollIntoView({ block: 'center' })
  }, [request])

  return [form, () => setRequest(count => count + 1)]
}
