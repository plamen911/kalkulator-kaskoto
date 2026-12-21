import { CheckIcon } from './icons'

export const steps = ['Оферта', 'Данни за МПС', 'Преглед МПС', 'Преглед заявка', 'Потвърждение']

// `current` is the wizard step, 1-5 (state.cart.data.step).
export default ({ current }) => (
  <div className="p-4 sm:p-6 md:p-8 bg-primary/90 border-b border-primary/30">
    <ol aria-label="Стъпки на заявката" className="flex items-center">
      {steps.map((label, index) => {
        const number = index + 1
        return (
          <li key={label} className="flex flex-col items-center w-1/5" aria-current={number === current ? 'step' : undefined}>
            <div className="relative flex items-center">
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center ${number <= current ? 'bg-white text-primary' : 'bg-white/30 text-white'}`}>
                {number < current
                  ? <CheckIcon className="w-4 h-4 sm:w-6 sm:h-6"/>
                  : <span className="text-sm sm:text-base font-medium">{number}</span>}
              </div>
              {number < steps.length && (
                <div
                  className={`absolute top-4 sm:top-5 h-0.5 left-8 right-0 sm:left-10 sm:right-0 ${number < current ? 'bg-primary' : 'bg-white/30'}`}
                  style={{ width: 'calc(100% - 8px)' }}
                />
              )}
            </div>
            <span className="mt-2 sm:mt-3 text-xs sm:text-sm font-medium text-white text-center max-w-[60px] sm:max-w-none truncate">
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  </div>
)
