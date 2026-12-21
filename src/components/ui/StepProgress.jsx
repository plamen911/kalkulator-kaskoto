import { IconCheck } from '@tabler/icons-react'

const steps = ['Оферта', 'Данни за МПС', 'Преглед МПС', 'Преглед на заявката', 'Потвърждение']

// `current` is the wizard step, 1-5 (state.cart.data.step).
export default ({ current }) => (
  <div className="casco-progress">
    <p>Стъпка {current} от {steps.length}</p>
    <ol aria-label="Стъпки на заявката">
      {steps.map((label, index) => {
        const number = index + 1
        const state = number < current ? 'done' : number === current ? 'current' : 'next'
        return (
          <li key={label} className={`is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="casco-progress-number" aria-hidden="true">
              {state === 'done' ? <IconCheck size={17}/> : number}
            </span>
            <span className="casco-progress-label">{label}</span>
          </li>
        )
      })}
    </ol>
  </div>
)
