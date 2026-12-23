import { IconCheck } from '@tabler/icons-react'

export const steps = ['Оферта', 'Данни за МПС', 'Преглед МПС', 'Преглед на заявката', 'Потвърждение']

// The client's design shows the steps only on the last page, so all but the last one are done.
export default () => (
  <div className="mx-auto mb-[1.65rem] max-w-xl text-center">
    <p className="mb-[1.6rem] inline-block rounded-full bg-white px-4 py-2 text-primary">
      Стъпка {steps.length} от {steps.length}
    </p>
    <ol aria-label="Стъпки на заявката" className="flex">
      {steps.map((label, index) => {
        const last = index === steps.length - 1
        return (
          <li key={label} aria-current={last ? 'step' : undefined} className="relative min-w-0 flex-1">
            <span aria-hidden="true" className="mx-auto mb-[.45rem] grid h-[2.1rem] w-[2.1rem] place-items-center rounded-full bg-white text-primary">
              {last ? index + 1 : <IconCheck size={17}/>}
            </span>
            {!last && (
              <span className="absolute left-[calc(50%+1.2rem)] top-[1.05rem] h-0.5 w-[calc(100%-2.4rem)] bg-[#ffffff65]"/>
            )}
            <span className="block truncate px-[.1rem] text-[.79rem] leading-normal min-[576px]:text-[.9rem]">{label}</span>
          </li>
        )
      })}
    </ol>
  </div>
)
