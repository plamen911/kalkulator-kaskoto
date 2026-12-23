import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { cartActions } from '../store/cart'
import Requester from '../utils/Requester.js'
import useShowError from '../utils/useShowError.js'
import { parseErrors } from '../utils/utils.js'
import Field from '../components/ui/Field'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import MessageModal from '../components/ui/MessageModal'
import NavButtons from '../components/ui/NavButtons'
import YesNoChoice from '../components/ui/YesNoChoice'

const Question = ({ name, label, ...choice }) => (
  <div className="mt-4 flex flex-wrap gap-x-3">
    <span id={`${name}-label`} className="uppercase">{label}</span>
    <YesNoChoice name={name} {...choice}/>
  </div>
)

export default () => {
  const cartData = useSelector(state => state.cart.data)
  const dispatch = useDispatch()

  const typed = cartData.vehicle_draft ?? cartData

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [form, showError] = useShowError()
  const [contactModal, setContactModal] = useState({ open: false, messages: [] })
  const [regNo, setRegNo] = useState(typed.reg_no)
  const [regCertNo, setRegCertNo] = useState(typed.reg_cert_no)
  const [usageId, setUsageId] = useState(typed.usage_id)
  const [wheelPosition, setWheelPosition] = useState(typed.wheel_position)
  const [cabriolet, setCabriolet] = useState(typed.cabriolet)
  const [taxiTraining, setTaxiTraining] = useState(typed.taxi_training)

  const vehicleUsages = cartData && cartData.initial_data && cartData.initial_data.vehicle_usages

  const goBack = () => {
    // Kept apart from the vehicle that was found: the order must not mix the two.
    dispatch(cartActions.update({
      step: 1,
      vehicle_draft: {
        reg_no: regNo,
        reg_cert_no: regCertNo,
        usage_id: usageId,
        wheel_position: wheelPosition,
        cabriolet,
        taxi_training: taxiTraining,
      },
    }))
  }

  const closeContactModal = () => {
    setContactModal({ open: false, messages: [] })
  }

  const goNext = async () => {
    setErrors({})

    const validationErrors = {}
    const trimmedRegNo = (regNo || '').trim()
    const trimmedRegCertNo = (regCertNo || '').trim()

    // Bulgarian plate: 1-2 region letters + 4 digits + 2 letters (Latin or Cyrillic)
    if (!trimmedRegNo) {
      validationErrors.reg_no = 'Моля, въведете рег. номер на МПС.'
    } else if (!/^[A-ZА-Я]{1,2}\d{4}[A-ZА-Я]{2}$/i.test(trimmedRegNo)) {
      validationErrors.reg_no = 'Невалиден рег. номер на МПС.'
    }

    // Registration certificate (талон): exactly 9 digits
    if (!trimmedRegCertNo) {
      validationErrors.reg_cert_no = 'Моля, въведете номер на талон.'
    } else if (!/^\d{9}$/.test(trimmedRegCertNo)) {
      validationErrors.reg_cert_no = 'Номерът на талон трябва да съдържа 9 цифри.'
    }

    if (!usageId) {
      validationErrors.usage_id = 'Моля, изберете предназначение на автомобила.'
    }

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      showError()
      return
    }

    // Dead-end business rules: this product can't insure these vehicles, so the
    // user needs the broker — surface them in the contact modal, not inline.
    const blockingMessages = []

    if (wheelPosition === '1') {
      blockingMessages.push('Автомобили с десен волан не се застраховат по този продукт.')
    }

    if (cabriolet === '1') {
      blockingMessages.push('Кабриолети не се застраховат по този продукт.')
    }

    if (taxiTraining === '1') {
      blockingMessages.push('Такси и учебни автомобили не се застраховат по този продукт.')
    }

    if (blockingMessages.length) {
      setContactModal({ open: true, messages: blockingMessages })
      return
    }

    if (!cartData.vehicle_expired && regCertNo && regNo === cartData.reg_no && regCertNo === cartData.reg_cert_no) {
      dispatch(cartActions.update({
        step: 3,
        vehicle_draft: null,
        usage_id: usageId,
        wheel_position: wheelPosition,
        cabriolet: cabriolet,
        taxi_training: taxiTraining,
      }))
    } else {
      setLoading(true)
      try {
        const vehicle = await Requester.getVehicle(regNo, regCertNo)
        setLoading(false)
        if (vehicle) {
          dispatch(cartActions.update({
            step: 3,
            reg_no: vehicle.reg_no,
            reg_cert_no: regCertNo,
            usage_id: usageId,
            wheel_position: wheelPosition,
            cabriolet: cabriolet,
            taxi_training: taxiTraining,
            vehicle,
            vehicle_expired: false,
            vehicle_draft: null
          }))
        } else {
          setLoading(false)
          setContactModal({
            open: true,
            messages: ['Не успяхме да намерим данни за вашето МПС. Моля, проверете въведените данни или се свържете с нас.'],
          })
        }
      } catch (err) {
        setLoading(false)
        const serverMessages = Object.values(parseErrors(err)).filter(Boolean)
        setContactModal({
          open: true,
          messages: ['Не успяхме да намерим данни за вашето МПС.', ...serverMessages],
        })
      }
    }
  }

  if (loading) return <LoadingSpinner/>

  return (
    <>
      <form ref={form} noValidate onSubmit={event => event.preventDefault()} className="pb-4">
        <Field name="reg_no" label="Рег. номер на МПС" value={regNo} onChange={setRegNo} error={errors.reg_no}
          maxLength="8" placeholder="Рег. номер на МПС"/>
        <Field name="reg_cert_no" label="Номер на талон" value={regCertNo} onChange={setRegCertNo} error={errors.reg_cert_no}
          maxLength="9" inputMode="numeric" placeholder="Номер на талон"/>
        <Field name="usage_id" label="Предназначение" value={usageId} onChange={setUsageId} error={errors.usage_id}
          placeholder="- Изберете -"
          options={Object.entries(vehicleUsages ?? {}).map(([value, label]) => ({ value, label }))}/>
        <Question name="wheel_position" label="Десен волан?" value={wheelPosition} onChange={setWheelPosition}/>
        <Question name="cabriolet" label="Кабриолет?" value={cabriolet} onChange={setCabriolet}/>
        <Question name="taxi_training" label="Такси/учебен?" value={taxiTraining} onChange={setTaxiTraining}/>
        <NavButtons onBack={goBack} onNext={goNext}/>
      </form>
      <MessageModal isOpen={contactModal.open} toggle={closeContactModal} messages={contactModal.messages}/>
    </>
  )
}
