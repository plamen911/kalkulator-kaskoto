import { ChevronLeft, ChevronRight } from './icons'

const button = 'rounded-md border border-[whitesmoke] bg-primary px-3 py-1.5 text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50'

export default ({ onBack, onNext }) => (
  <div className="mt-4 flex justify-between">
    <button type="button" onClick={onBack} className={button}><ChevronLeft/> Назад</button>
    <button type="button" onClick={onNext} className={button}>Продължи <ChevronRight/></button>
  </div>
)
