// A yes/no question with two big buttons, which are real radio inputs. They look like the choices
// on the first page of daike.eu/imushtestvo (QuoteChoices in propcalc-client).
export default ({ name, label, value, onChange, yes = '1', no = '2' }) => (
  <fieldset className="mb-4">
    <legend className="mb-2 uppercase">{label}</legend>
    <div className="grid grid-cols-2 gap-2">
      {[['yes', yes, 'Да'], ['no', no, 'Не']].map(([key, optionValue, text]) => (
        <label key={key} className="relative min-w-0 cursor-pointer">
          <input type="radio" id={`${name}-${key}`} name={name} value={optionValue} checked={value === optionValue}
            onChange={() => onChange(optionValue)} className="peer sr-only"/>
          <span className="flex h-full min-h-[44px] items-center justify-center rounded-md border border-white/50 px-3 py-2 text-center peer-checked:bg-white peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-white">
            {text}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
)
