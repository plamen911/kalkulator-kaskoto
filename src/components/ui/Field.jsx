import Select from './Select'

// A required text field with its label and error, or a dropdown when it gets `options`.
export default ({ name, label, error, onChange, options, placeholder, ...props }) => {
  const shared = {
    id: name,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${name}-error` : undefined,
    ...props,
  }

  return (
    <div className="mb-4">
      <label id={`${name}-label`} htmlFor={name} className="mb-2 inline-block uppercase">{label}</label>
      {options ? (
        <Select labelId={`${name}-label`} options={options} placeholder={placeholder} onChange={onChange} {...shared}/>
      ) : (
        <input className="field" name={name} required placeholder={placeholder}
          onChange={event => onChange(event.target.value)} {...shared}/>
      )}
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1 text-[.875em] text-[#ffdab9]">{error}</p>
      )}
    </div>
  )
}
