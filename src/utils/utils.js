export const formatCurrency = number => {
  return new Intl.NumberFormat('bg-BG', {
    style: 'currency',
    currency: 'EUR',
    useGrouping: 'always'
  }).format(number)
}

// The API's validation errors: field => first message. Empty when there are none, as when the
// server cannot be reached or fails: then the page has to say so itself.
export const parseErrors = err => (
  Object.fromEntries(
    Object.entries(err.response?.data?.errors ?? {})
      .map(([field, messages]) => [field, [].concat(messages)[0]])
  )
)
