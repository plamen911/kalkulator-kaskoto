import Select from './Select'

// A required text field with its label and error, or a dropdown when it gets `options`.
// `panel` is for the white sections.
export default ({ name, label, error, onChange, panel = false, options, ...props }) => {
  const border = error
    ? (panel ? 'border-error' : 'border-red-600 ring-2 ring-red-300 focus:ring-red-300 focus:border-red-600')
    : 'border-gray-300 focus:ring-primary focus:border-primary'

  return (
    <div>
      <label id={`${name}-label`} htmlFor={name} className={panel ? 'block text-sm font-medium mb-1' : 'block text-sm sm:text-base font-medium text-white mb-1 sm:mb-2'}>
        {label} <span className={panel ? 'text-primary' : 'text-red-300'}>*</span>
      </label>
      {options ? (
        <Select id={name} labelId={`${name}-label`} options={options} onChange={onChange} error={error}
          describedBy={error ? `${name}-error` : undefined} {...props}/>
      ) : (
        <input
          id={name}
          name={name}
          onChange={event => onChange(event.target.value)}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`block w-full rounded-md shadow-sm text-base text-black touch-manipulation ${panel ? 'min-h-11 py-2.5' : 'py-3.5 sm:py-2.5'} ${border}`}
          {...props}
        />
      )}
      {error && (
        <p id={`${name}-error`} role="alert" className={`mt-1.5 text-sm font-medium ${panel ? 'text-error' : 'text-red-100'}`}>{error}</p>
      )}
    </div>
  )
}
