import { useSelector } from 'react-redux'
import Dialog from './Dialog'
import { Envelope, Headset, Phone } from './icons'

export default ({ isOpen, toggle, messages = [], title = 'Нека Ви помогнем!' }) => {
  const initialData = useSelector(state => state.cart.data.initial_data)
  if (!isOpen) return null

  const phones = [initialData?.our_office_phone1, initialData?.our_office_phone2].filter(Boolean)
  const email = initialData?.our_office_email

  return (
    <Dialog bare title={title} onClose={toggle}>
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-[66px] w-[66px] items-center justify-center rounded-full bg-primary text-[27px] text-white">
          <Headset/>
        </div>
        <h3 className="mb-4 text-xl font-bold leading-tight text-primary">{title}</h3>
        {messages.map(message => <p key={message} className="mb-2 text-[#6c757d]">{message}</p>)}

        <div className="mt-6 rounded-xl border border-[#f1dfe2] bg-[#faf3f4] p-[18px]">
          <p className="mb-1 text-sm text-[#6c757d]">Свържете се с нас за съдействие:</p>
          <p className="font-bold text-primary">{initialData?.our_broker_name}</p>
          <p className="mb-4 text-sm text-[#6c757d]">{initialData?.our_office_name}</p>
          {phones.map(phone => (
            <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`}
              className="mb-2 block rounded-[9px] border border-[whitesmoke] bg-primary px-3.5 py-[9px] font-semibold text-white hover:bg-black">
              <Phone/> {phone}
            </a>
          ))}
          {email && (
            <a href={`mailto:${email}`} className="mt-1 inline-block font-semibold text-primary hover:underline">
              <Envelope/> {email}
            </a>
          )}
        </div>

        <button type="button" onClick={toggle} className="mt-4 rounded-md px-3 py-1.5 text-[#6c757d]">Затвори</button>
      </div>
    </Dialog>
  )
}
