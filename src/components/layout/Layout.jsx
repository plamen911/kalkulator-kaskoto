import { useEffect, useRef } from 'react'
import BrandHeader from './BrandHeader'
import InstallCalculatorButton from '../ui/InstallCalculatorButton'
import { steps } from '../ui/StepProgress'

export default ({ step, children }) => {
  const content = useRef(null)
  const shownStep = useRef(step)

  useEffect(() => {
    // Only a step change moves to the content, not the first load. The last page has its own heading.
    if (shownStep.current === step) return
    shownStep.current = step
    if (step === steps.length) return
    content.current?.focus({ preventScroll: true })
    content.current?.scrollIntoView({ block: 'start' })
  }, [step])

  return (
    <main className="mx-auto min-h-screen max-w-[1200px] py-1 leading-normal text-[#212529]">
      <BrandHeader/>
      {/* The steps are shown only on the last page, so the label tells screen readers where they are. */}
      <div ref={content} tabIndex={-1} role="group" aria-label={`Стъпка ${step} от ${steps.length}: ${steps[step - 1]}`}
        className="mx-auto p-2 focus:outline-none md:w-4/5 lg:w-2/3">
        <InstallCalculatorButton/>
        {children}
      </div>
    </main>
  )
}
