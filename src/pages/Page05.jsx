import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { IconCheck } from '@tabler/icons-react'

import { cartActions } from '../store/cart'
import Layout from '../components/layout/Layout'
import CascoCard from '../components/layout/CascoCard'
import StepProgress from '../components/ui/StepProgress'
// Inlined: deploy.sh ships only one JS and one CSS file.
import logo from '../assets/brand/daike-logo.jpg?inline'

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
    <Layout>
      <CascoCard>
        <StepProgress current={5}/>

        <section className="casco-accepted" aria-labelledby="casco-accepted-title">
          <span className="casco-accepted-mark" aria-hidden="true"><IconCheck size={23}/></span>
          <h2 id="casco-accepted-title" ref={heading} tabIndex={-1}>
            Заявката е приета
          </h2>
          <p className="casco-accepted-number">Номер на заявката <strong>{order.order_num}</strong></p>
          <p>Благодарим ви за доверието. Ще се свържем с вас по телефон или имейл, за да уточним плащането и получаването на полицата.</p>

          <div className="casco-accepted-contact">
            <img src={logo} alt="Застраховайте с Дайке"/>
            <p>Част от {initialData?.our_office_name || 'ДЖЕНЕРАЛ БРОКЕР КЛУБ ООД'}</p>
            {officeEmail && <a href={`mailto:${officeEmail}`}>{officeEmail}</a>}
            {phones.length > 0 && (
              <div className="casco-accepted-phones">
                {phones.map(phone => <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>)}
              </div>
            )}
          </div>

          <button type="button" className="casco-accepted-done" onClick={() => dispatch(cartActions.clear())}>
            Готово
          </button>
        </section>
      </CascoCard>
    </Layout>
  )
}
