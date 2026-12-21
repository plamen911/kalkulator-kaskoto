import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { cartActions } from '../store/cart'
import { parseErrors } from '../utils/utils.js'
import Requester from '../utils/Requester.js'
import useShowError from '../utils/useShowError.js'
import Field from '../components/ui/Field'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import MessageModal from '../components/ui/MessageModal'
import OrderDocuments from '../components/ui/OrderDocuments'
import PageTitle from '../components/ui/PageTitle'
import YesNoChoice from '../components/ui/YesNoChoice'

const action = 'min-h-11 rounded-full px-6 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary'
const panel = 'rounded-xl bg-white p-4 text-gray-900 sm:p-5'

const CountQuestion = ({ name, label, value, onChange }) => (
  <div className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4">
    <label htmlFor={name} className="text-sm font-medium sm:text-base">{label}</label>
    <div className="relative rounded-md shadow-sm sm:w-40">
      <input inputMode="numeric" autoComplete="off" id={name} name={name} value={value}
        onChange={event => onChange(event.target.value.replace(/\D/g, '').slice(0, 2))}
        className="block min-h-11 w-full pr-12 rounded-md border-gray-300 text-base text-black focus:border-primary focus:ring-primary"/>
      <div aria-hidden="true" className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
        <span className="text-gray-700 text-sm sm:text-base font-medium">бр.</span>
      </div>
    </div>
  </div>
)

// The fields that show their own error. Any other error goes to the contact window.
const visibleFields = ['client_names', 'id_number', 'address', 'phone', 'email']

export default () => {
  const cartData = useSelector(state => state.cart.data)
  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [form, showError] = useShowError()
  const [contactMessages, setContactMessages] = useState([])
  const [clientNames, setClientNames] = useState(cartData.client_names)
  const [idNumber, setIdNumber] = useState(cartData.id_number)
  const [address, setAddress] = useState(cartData.address)
  const [phone, setPhone] = useState(cartData.phone)
  const [email, setEmail] = useState(cartData.email)
  const [numKeys, setNumKeys] = useState(cartData.num_keys)
  const [numAlarmControls, setNumAlarmControls] = useState(cartData.num_alarm_controls)
  const [hasLostKeys, setHasLostKeys] = useState(cartData.has_lost_keys)
  const [pastTheft, setPastTheft] = useState(cartData.past_theft)
  const [futurePledge, setFuturePledge] = useState(cartData.future_pledge)
  const [personalDataConsent, setPersonalDataConsent] = useState(false)

  const goBack = () => {
    dispatch(cartActions.update({
      step: 3,
      client_names: clientNames,
      id_number: idNumber,
      address: address,
      phone: phone,
      email: email,
      num_keys: numKeys,
      num_alarm_controls: numAlarmControls,
      has_lost_keys: hasLostKeys,
      past_theft: pastTheft,
      future_pledge: futurePledge
    }))
  }

  const goNext = async event => {
    event.preventDefault()
    if (loading) return
    setErrors({})

    if (!personalDataConsent) {
      setErrors({ personalDataConsent: 'Моля, потвърдете съгласието за обработване на личните данни.' })
      showError()
      return
    }

    setLoading(true)

    try {

      const payload = {
        insurance_id: cartData.insurance_id,
        insurance_amount: +cartData.insurance_amount,
        insurance_type: cartData.insurance_type,
        discount_price: +cartData.discount_price,
        standard_price: +cartData.standard_price,
        vehicle_id: +cartData.vehicle.id,
        usage_id: +cartData.usage_id,
        wheel_position: +cartData.wheel_position,
        cabriolet: +cartData.cabriolet,
        taxi_training: +cartData.taxi_training,
        client_names: clientNames,
        id_number: idNumber,
        address: address,
        phone: phone,
        email: email,
        num_keys: numKeys,
        num_alarm_controls: numAlarmControls,
        has_lost_keys: hasLostKeys,
        past_theft: +pastTheft,
        future_pledge: +futurePledge,
        personal_data_consent: personalDataConsent,
        // Both are confirmed by the sentence above the submit button.
        broker_mandate_confirmed: true,
        broker_info_acknowledged: true
      }

      const order = await Requester.placeOrder(payload)
      setLoading(false)

      dispatch(cartActions.update({step: 5, order}))

    } catch (err) {
      setLoading(false)
      const apiErrors = parseErrors(err)
      setErrors(apiErrors)
      showError()
      // Page 2 has to look the vehicle up again, although its numbers are the same.
      if (apiErrors.vehicle_id) dispatch(cartActions.update({ vehicle_expired: true }))

      if (!visibleFields.some(field => apiErrors[field])) {
        const messages = Object.values(apiErrors).filter(Boolean)
        // Without an answer the order may still have been saved, so do not invite a second one.
        setContactMessages(messages.length ? messages : [
          'Не получихме потвърждение, че заявката Ви е приета. Моля, свържете се с нас, преди да я изпратите отново.'
        ])
      }
    }
  }

  const openContract = () => Requester.openContractPreview({
    client_names: clientNames,
    id_number: idNumber,
    address,
    phone,
    email
  })

  if (loading) return <LoadingSpinner message="Изпращаме заявката…"/>

  return (
    <>
      <PageTitle>Преглед на заявката</PageTitle>
      <form ref={form} onSubmit={goNext} noValidate className="space-y-4">
        <section className={panel}>
          <h3 className="text-lg font-semibold mb-3">Данни за клиента</h3>
          <div className="space-y-4">
            <Field panel name="client_names" label="Имена" value={clientNames} onChange={setClientNames} error={errors.client_names}
              autoComplete="name" placeholder="Имена по лична карта"/>
            <Field panel name="id_number" label="ЕГН" value={idNumber} onChange={setIdNumber} error={errors.id_number}
              inputMode="numeric" placeholder="ЕГН"/>
            <Field panel name="address" label="Адрес по лична карта" value={address} onChange={setAddress} error={errors.address}
              autoComplete="street-address" placeholder="Адрес"/>
            <Field panel name="phone" label="Телефон за връзка" value={phone} onChange={setPhone} error={errors.phone}
              type="tel" autoComplete="tel" placeholder="Телефон"/>
            <Field panel name="email" label="E-mail" value={email} onChange={setEmail} error={errors.email}
              type="email" autoComplete="email" placeholder="E-mail"/>
          </div>
        </section>

        <section className={panel}>
          <h3 className="text-lg font-semibold">Допълнителни данни</h3>
          <div className="mt-1 divide-y divide-gray-200">
            <CountQuestion name="num_keys" value={numKeys} onChange={setNumKeys}
              label="1. Брой ключове, с които разполагате към момента"/>
            <CountQuestion name="num_alarm_controls" value={numAlarmControls} onChange={setNumAlarmControls}
              label="2. Брой дистанционни за алармената система, с които разполагате към момента"/>
            <YesNoChoice panel name="has_lost_keys" no="0" value={hasLostKeys} onChange={setHasLostKeys}
              label="3. Известно ли Ви е да са изгубвани (крадени) ключове и/или дистанционните за алармената с-ма и имобилайзер, и/или свидетелството за регистрация на МПС?"/>
            <YesNoChoice panel name="past_theft" no="0" value={pastTheft} onChange={setPastTheft}
              label="4. Известно ли Ви е МПС да е било противозаконно отнемано или да е имало опити за кражбата му?"/>
            <YesNoChoice panel name="future_pledge" no="0" value={futurePledge} onChange={setFuturePledge}
              label="5. Ще бъде ли МПС обект на залог за получаване на кредит/заем?"/>
          </div>
        </section>

        {/* From here to the end of the form: the client's own design */}
        <section className="pt-2">
          <h3 className="mb-3 text-2xl font-medium leading-tight">Преглед и потвърждение</h3>
          <OrderDocuments initialData={cartData.initial_data} onOpenContract={openContract}/>

          <div className="mb-3.5 mt-5 flex items-start gap-2.5">
            <input
              type="checkbox"
              id="personal-data-consent"
              checked={personalDataConsent}
              onChange={event => {
                setPersonalDataConsent(event.target.checked)
                if (event.target.checked) {
                  setErrors(({ personalDataConsent, ...remaining }) => remaining)
                }
              }}
              aria-invalid={Boolean(errors.personalDataConsent)}
              aria-describedby={errors.personalDataConsent ? 'casco-consent-error' : undefined}
              className="mt-0.5 h-[1.3rem] w-[1.3rem] shrink-0 rounded border-gray-300 text-primary focus:ring-white focus:ring-offset-primary"
            />
            <div>
              <label htmlFor="personal-data-consent">
                Съгласявам се ДЖЕНЕРАЛ БРОКЕР КЛУБ ООД да обработва личните ми данни за застрахователно обслужване.
              </label>
              {errors.personalDataConsent && (
                <p id="casco-consent-error" role="alert" className="mt-1 text-sm text-[#f9e8eb]">{errors.personalDataConsent}</p>
              )}
            </div>
          </div>

          <p className="mb-4 text-[#f9e8eb]">
            Със заявката потвърждавате договора за възлагане и че сте запознати с информацията по чл. 325 КЗ.
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row-reverse sm:justify-between">
            <button type="submit" className={`${action} bg-white font-bold text-primary hover:bg-[#faf3f4]`}>
              Изпрати заявка за полица
            </button>
            <button type="button" onClick={goBack} className={`${action} bg-primary-dark hover:bg-primary-darker`}>
              Назад
            </button>
          </div>
        </section>
      </form>
      <MessageModal isOpen={contactMessages.length > 0} toggle={() => setContactMessages([])} messages={contactMessages}/>
    </>
  )
}
