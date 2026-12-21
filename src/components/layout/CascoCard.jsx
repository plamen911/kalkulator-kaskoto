import { useEffect, useRef } from 'react'
import StepProgress, { steps } from '../ui/StepProgress'

// The card of the home insurance calculator. The first page has no badge and no steps, on purpose.
export default ({ step, children }) => {
  const heading = useRef(null)
  const shownStep = useRef(step)

  useEffect(() => {
    // Only a step change moves to the heading, not the first load. The last page has its own heading.
    if (shownStep.current === step) return
    shownStep.current = step
    if (step === steps.length) return
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'start' })
  }, [step])

  return (
    <div className="bg-primary text-white rounded-lg shadow-lg overflow-clip transition-all duration-300 hover:shadow-xl">
      <div className={`p-4 sm:p-6 md:p-8 border-b border-primary/30 flex flex-col sm:flex-row items-center gap-3 sm:gap-0 ${step > 1 ? 'justify-between' : 'justify-center'}`}>
        <h2 ref={heading} tabIndex={-1} className="focus:outline-none text-xl sm:text-2xl font-medium text-center sm:text-left">
          ЗАСТРАХОВКА КАСКОТО
        </h2>
        {step > 1 && (
          <span className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white text-primary rounded-full border-2 border-white text-sm sm:text-base font-medium whitespace-nowrap">
            Стъпка {step} от {steps.length}
          </span>
        )}
      </div>
      {step > 1 && <StepProgress current={step}/>}
      <div className={`p-4 sm:p-6 md:p-8 bg-primary ${step > 1 ? '' : '!pt-0'}`}>
        {children}
      </div>
    </div>
  )
}
