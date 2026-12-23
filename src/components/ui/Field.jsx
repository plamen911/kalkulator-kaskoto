// A required text field with its label and error, or a dropdown when it gets `options`.
export default ({ name, label, error, onChange, options, placeholder, ...props }) => {
  const shared = {
    id: name,
    name,
    onChange: event => onChange(event.target.value),
    required: true,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${name}-error` : undefined,
    ...props,
  }

  return (
    <div className="mb-4">
      <label htmlFor={name} className="mb-2 inline-block uppercase">{label}</label>
      {options ? (
        <select className="field field-select" {...shared}>
          <option value="">{placeholder}</option>
          {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : (
        <input className="field" placeholder={placeholder} {...shared}/>
      )}
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1 text-[.875em] text-[#ffdab9]">{error}</p>
      )}
    </div>
  )
}
