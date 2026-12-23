// The answers of a yes/no question. The question itself is an element with the id `${name}-label`.
export default ({ name, value, onChange, yes = '1', no = '2' }) => (
  <div role="radiogroup" aria-labelledby={`${name}-label`} className="flex gap-4 whitespace-nowrap">
    {[['yes', yes, 'Да'], ['no', no, 'Не']].map(([key, optionValue, text]) => (
      <label key={key} className="flex cursor-pointer gap-2">
        <input type="radio" id={`${name}-${key}`} name={name} value={optionValue} checked={value === optionValue}
          onChange={() => onChange(optionValue)}
          className="mt-1 h-4 w-4 shrink-0 border-black/25 text-[#0d6efd] focus:ring-4 focus:ring-[#0d6efd]/25 focus:ring-offset-0"/>
        <span className="uppercase">{text}</span>
      </label>
    ))}
  </div>
)
