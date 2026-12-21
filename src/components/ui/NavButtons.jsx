import { ArrowBack, ArrowForward } from './icons'

const base = 'inline-flex items-center justify-center px-6 sm:px-5 border text-base rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white transition-all duration-200 hover:scale-105 touch-manipulation py-4 sm:py-3 min-h-[60px] sm:min-h-[48px]'

export default ({ onBack, onNext, nextLabel = 'ПРОДЪЛЖИ', nextType = 'button' }) => (
  <div className="flex flex-col sm:flex-row justify-between gap-4 mt-6">
    <button type="button" onClick={onBack}
      className={`${base} border-transparent text-white bg-primary-dark hover:bg-primary-darker order-2 sm:order-1`}>
      <ArrowBack className="mr-2 sm:mr-1.5 h-5 w-5"/> НАЗАД
    </button>
    <button type={nextType} onClick={onNext}
      className={`${base} border-primary/25 shadow-sm font-medium text-primary bg-white hover:bg-white/90 order-1 sm:order-2`}>
      {nextLabel} <ArrowForward className="ml-2 sm:ml-1.5 h-5 w-5"/>
    </button>
  </div>
)
