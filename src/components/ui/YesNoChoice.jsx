import { CheckCircle } from './icons'

const Option = ({ id, name, value, chosen, onChange, className, children }) => (
  <label className="cursor-pointer min-w-0">
    <input type="radio" id={id} name={name} value={value} checked={chosen} onChange={() => onChange(value)} className="sr-only peer"/>
    <span className={className}>{children}</span>
  </label>
)

// Two buttons that are real radio inputs. On the red card they look like the choices of the home
// insurance calculator's first page; with `panel`, on white, like its questions about the building.
export default ({ name, label, value, onChange, yes = '1', no = '2', panel = false }) => {
  const options = [['yes', yes, 'Да'], ['no', no, 'Не']]

  if (panel) {
    return (
      <div role="radiogroup" aria-labelledby={`${name}-label`} className="grid gap-2 py-3 last:pb-0 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4">
        <span id={`${name}-label`} className="text-sm font-medium sm:text-base">{label}</span>
        <div className="grid grid-cols-2 gap-2 sm:w-40">
          {options.map(([key, optionValue, text]) => (
            <Option key={key} id={`${name}-${key}`} name={name} value={optionValue} chosen={value === optionValue} onChange={onChange}
              className="relative flex min-h-11 items-center justify-center rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2">
              {value === optionValue && <CheckCircle className="absolute left-2 h-[1em] w-[1em]"/>}
              {text}
            </Option>
          ))}
        </div>
      </div>
    )
  }

  return (
    <fieldset>
      <legend className="mb-2 text-sm sm:text-base font-medium">{label} <span className="text-red-300">*</span></legend>
      <div className="gap-2 grid grid-cols-2">
        {options.map(([key, optionValue, text]) => (
          <Option key={key} id={`${name}-${key}`} name={name} value={optionValue} chosen={value === optionValue} onChange={onChange}
            className="flex h-full min-h-[44px] items-center justify-center rounded-md border px-3 py-2 text-center peer-checked:bg-white peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-white border-white/50">
            {text}
          </Option>
        ))}
      </div>
    </fieldset>
  )
}
