import { useSelector } from 'react-redux'
import Dialog from './Dialog'

export default ({ isOpen, toggle, messages = [], title = 'Нека Ви помогнем!' }) => {
  const initialData = useSelector(state => state.cart.data.initial_data)
  if (!isOpen) return null

  const phones = [initialData?.our_office_phone1, initialData?.our_office_phone2].filter(Boolean)
  const email = initialData?.our_office_email

  return (
    <Dialog title={title} onClose={toggle}>
      <div className="space-y-2">
        {messages.map(message => <p key={message}>{message}</p>)}
      </div>
      <div className="mt-5 border-t border-gray-200 pt-5 text-center">
        <p className="text-sm text-gray-700">Свържете се с нас за съдействие:</p>
        <p className="font-semibold text-primary">{initialData?.our_broker_name}</p>
        <p className="text-sm text-gray-700">{initialData?.our_office_name}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          {phones.map(phone => (
            <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`}
              className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full bg-primary px-6 py-2.5 text-base font-semibold text-white hover:bg-primary-dark">
              {phone}
            </a>
          ))}
        </div>
        {email && (
          <a href={`mailto:${email}`} className="mt-3 inline-block break-all text-sm font-medium text-primary underline underline-offset-2">{email}</a>
        )}
      </div>
    </Dialog>
  )
}
