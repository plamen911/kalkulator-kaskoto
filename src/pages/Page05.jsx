import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { IconCheck } from '@tabler/icons-react'

import { cartActions } from '../store/cart'
import StepProgress from '../components/ui/StepProgress'
import logo from '../assets/brand/daike-logo.jpg'

export default () => {
  const { initial_data: initialData, order } = useSelector(state => state.cart.data)
  const dispatch = useDispatch()
  const heading = useRef(null)
  const officeEmail = initialData?.our_office_email
  const phones = [initialData?.our_office_phone1, initialData?.our_office_phone2].filter(Boolean)

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    heading.current?.closest('section')?.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <>
      <StepProgress/>
      <section aria-labelledby="casco-accepted-title"
        className="mx-auto max-w-xl rounded-2xl bg-white px-4 py-6 text-center text-gray-700 sm:p-8">
        <span className="mx-auto mb-3.5 grid h-[2.55rem] w-[2.55rem] place-items-center rounded-full bg-[#f3e9eb] text-primary" aria-hidden="true">
          <IconCheck size={23}/>
        </span>
        <h3 id="casco-accepted-title" ref={heading} tabIndex={-1}
          className="mb-3 text-[clamp(1.45rem,6vw,2rem)] font-bold leading-tight text-primary focus:outline-none">
          Заявката е приета
        </h3>
        <p className="mb-2.5">
          Номер на заявката <strong className="inline-block text-primary [overflow-wrap:anywhere]">{order.order_num}</strong>
        </p>
        <p>Благодарим ви за доверието. Ще се свържем с вас по телефон или имейл, за да уточним плащането и получаването на полицата.</p>

        <div className="mt-5 border-t border-[#e6e6e6] pt-5">
          <img className="mx-auto mb-2 h-auto w-40" src={logo} alt="Застраховайте с Дайке"/>
          <p className="mb-2.5">Част от {initialData?.our_office_name || 'ДЖЕНЕРАЛ БРОКЕР КЛУБ ООД'}</p>
          {officeEmail && (
            <a href={`mailto:${officeEmail}`} className="text-primary underline underline-offset-2 [overflow-wrap:anywhere]">{officeEmail}</a>
          )}
          {phones.length > 0 && (
            <div className="mt-2 flex flex-wrap justify-center gap-x-3.5 gap-y-1.5">
              {phones.map(phone => (
                <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`} className="whitespace-nowrap text-primary underline underline-offset-2">{phone}</a>
              ))}
            </div>
          )}
        </div>

        <button type="button" onClick={() => dispatch(cartActions.clear())}
          className="mt-6 min-h-[2.85rem] w-full rounded-full bg-primary px-4 py-2.5 font-semibold text-white hover:bg-primary-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark focus-visible:ring-offset-2">
          Готово
        </button>
      </section>
    </>
  )
}
