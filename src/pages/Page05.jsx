import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { cartActions } from '../store/cart'
import { CheckIcon } from '../components/ui/icons'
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
    <section aria-labelledby="casco-accepted-title"
      className="mx-auto max-w-xl rounded-2xl bg-white px-4 py-6 text-center text-gray-900 shadow-sm sm:px-8 sm:py-8">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        <CheckIcon className="h-5 w-5"/>
      </div>
      <h3 id="casco-accepted-title" ref={heading} tabIndex={-1}
        className="text-2xl font-bold tracking-tight text-primary focus:outline-none sm:text-3xl">
        Заявката е приета
      </h3>
      <p className="mt-2 text-sm text-gray-700">
        Номер на заявката <strong className="ml-1 inline-block break-all text-base text-primary">{order.order_num}</strong>
      </p>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-gray-700 sm:text-base">
        Благодарим ви за доверието. Ще се свържем с вас по телефон или имейл, за да уточним плащането и получаването на полицата.
      </p>

      <div className="mt-5 border-t border-gray-200 pt-5">
        <img className="mx-auto h-auto w-36 sm:w-44" src={logo} alt="Застраховайте с Дайке"/>
        <p className="mt-2 text-sm text-gray-700">Част от {initialData?.our_office_name || 'ДЖЕНЕРАЛ БРОКЕР КЛУБ ООД'}</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-medium text-primary">
          {officeEmail && <a href={`mailto:${officeEmail}`} className="break-all underline underline-offset-2">{officeEmail}</a>}
          {phones.map(phone => (
            <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`} className="whitespace-nowrap underline underline-offset-2">{phone}</a>
          ))}
        </div>
      </div>

      <button type="button" onClick={() => dispatch(cartActions.clear())}
        className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-8 py-2.5 text-base font-semibold text-white hover:bg-primary-dark focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:w-auto">
        Готово
      </button>
    </section>
  )
}
