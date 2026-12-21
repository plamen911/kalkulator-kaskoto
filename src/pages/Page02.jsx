import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Button, Col, Form, FormFeedback, FormGroup, Input, Label, Row } from 'reactstrap'

import { cartActions } from '../store/cart'
import Layout from '../components/layout/Layout'
import StepProgress from '../components/ui/StepProgress'
import CascoCard from '../components/layout/CascoCard'
import Requester from '../utils/Requester.js'
import { parseErrors } from '../utils/utils.js'
import MyClipLoader from '../components/ui/MyClipLoader.jsx'
import MessageModal from '../components/ui/MessageModal.jsx'

export default () => {
  const cartData = useSelector(state => state.cart.data)
  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [contactModal, setContactModal] = useState({ open: false, messages: [] })
  const [regNo, setRegNo] = useState(cartData.reg_no)
  const [regCertNo, setRegCertNo] = useState(cartData.reg_cert_no)
  const [usageId, setUsageId] = useState(cartData.usage_id)
  const [wheelPosition, setWheelPosition] = useState(cartData.wheel_position)
  const [cabriolet, setCabriolet] = useState(cartData.cabriolet)
  const [taxiTraining, setTaxiTraining] = useState(cartData.taxi_training)

  const vehicleUsages = cartData && cartData.initial_data && cartData.initial_data.vehicle_usages

  const goBack = () => {
    dispatch(cartActions.update({step: 1}))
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

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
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

    if (regCertNo && regNo === cartData.reg_no && regCertNo === cartData.reg_cert_no) {
      dispatch(cartActions.update({
        step: 3,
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
            vehicle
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

  return (
    <Layout>
      <CascoCard>
        <StepProgress current={2}/>
        {loading ? (
          <MyClipLoader loading={loading}/>
        ) : (
          <Form>
            <FormGroup>
              <Label for="reg_no">
                РЕГ. НОМЕР НА МПС
              </Label>
              <Input
                type="text"
                id="reg_no"
                name="reg_no"
                onChange={e => setRegNo(e.target.value)}
                value={regNo}
                maxLength="8"
                placeholder="Рег. номер на МПС"
                required={true}
                invalid={errors.hasOwnProperty('reg_no')}
              />
              <FormFeedback>
                {errors.reg_no}
              </FormFeedback>
            </FormGroup>
            <FormGroup>
              <Label for="reg_cert_no">
                НОМЕР НА ТАЛОН
              </Label>
              <Input
                type="text"
                id="reg_cert_no"
                name="reg_cert_no"
                onChange={e => setRegCertNo(e.target.value)}
                value={regCertNo}
                maxLength="9"
                required={true}
                placeholder="Номер на талон"
                invalid={errors.hasOwnProperty('reg_cert_no')}
              />
              <FormFeedback>
                {errors.reg_cert_no}
              </FormFeedback>
            </FormGroup>
            <FormGroup>
              <Label for="usage_id">
                ПРЕДНАЗНАЧЕНИЕ
              </Label>
              <Input
                type="select"
                id="usage_id"
                name="usage_id"
                onChange={e => setUsageId(e.target.value)}
                value={usageId}
                className="form-control"
              >
                <option value="">- Изберете -</option>
                {vehicleUsages && Object.keys(vehicleUsages).map(k => (
                  <option value={k} key={k}>
                    {vehicleUsages[k]}
                  </option>
                ))}
              </Input>
            </FormGroup>
            <div className="d-flex justify-start">
              <span id="wheel-position-label" className="form-label mr-3 mb-0">
                ДЕСЕН ВОЛАН?
              </span>
              &nbsp; &nbsp;
              <div className="custom-control custom-radio custom-control-inline" role="radiogroup" aria-labelledby="wheel-position-label">
                <FormGroup
                  check
                  inline
                >
                  <Input
                    type="radio"
                    id="wheel-position-yes"
                    name="wheel_position"
                    value="1"
                    onChange={() => setWheelPosition('1')}
                    checked={'1' === wheelPosition}
                  />
                  <Label
                    for="wheel-position-yes"
                    check
                  >
                    ДА
                  </Label>
                </FormGroup>
                <FormGroup
                  check
                  inline
                >
                  <Input
                    type="radio"
                    id="wheel-position-no"
                    name="wheel_position"
                    value="2"
                    onChange={() => setWheelPosition('2')}
                    checked={'2' === wheelPosition}
                  />
                  <Label
                    for="wheel-position-no"
                    check
                  >
                    НЕ
                  </Label>
                </FormGroup>
              </div>
            </div>
            <div className="d-flex justify-start mt-3">
              <span id="cabriolet-label" className="form-label mr-3 mb-0">
                КАБРИОЛЕТ?
              </span>
              &nbsp; &nbsp;
              <div className="custom-control custom-radio custom-control-inline" role="radiogroup" aria-labelledby="cabriolet-label">
                <FormGroup
                  check
                  inline
                >
                  <Input
                    type="radio"
                    id="cabriolet-yes"
                    name="cabriolet"
                    value="1"
                    onChange={() => setCabriolet('1')}
                    checked={'1' === cabriolet}
                  />
                  <Label
                    for="cabriolet-yes"
                    check
                  >
                    ДА
                  </Label>
                </FormGroup>
                <FormGroup
                  check
                  inline
                >
                  <Input
                    type="radio"
                    id="cabriolet-no"
                    name="cabriolet"
                    value="2"
                    onChange={() => setCabriolet('2')}
                    checked={'2' === cabriolet}
                  />
                  <Label
                    for="cabriolet-no"
                    check
                  >
                    НЕ
                  </Label>
                </FormGroup>
              </div>
            </div>
            <div className="d-flex justify-start mt-3">
              <span id="taxi-training-label" className="form-label mr-3 mb-0">
                ТАКСИ/УЧЕБЕН?
              </span>
              &nbsp; &nbsp;
              <div className="custom-control custom-radio custom-control-inline" role="radiogroup" aria-labelledby="taxi-training-label">
                <FormGroup
                  check
                  inline
                >
                  <Input
                    type="radio"
                    id="taxi-training-yes"
                    name="taxi_training"
                    value="1"
                    onChange={() => setTaxiTraining('1')}
                    checked={'1' === taxiTraining}
                  />
                  <Label
                    for="taxi-training-yes"
                    check
                  >
                    ДА
                  </Label>
                </FormGroup>
                <FormGroup
                  check
                  inline
                >
                  <Input
                    type="radio"
                    id="taxi-training-no"
                    name="taxi_training"
                    value="2"
                    onChange={() => setTaxiTraining('2')}
                    checked={'2' === taxiTraining}
                  />
                  <Label
                    for="taxi-training-no"
                    check
                  >
                    НЕ
                  </Label>
                </FormGroup>
              </div>
            </div>
            <FormGroup>
              <div className="mt-3 d-flex justify-content-between">
                <Button color="secondary" onClick={goBack}>
                  <i className="fas fa-chevron-left"></i> Назад
                </Button>
                <Button color="primary" onClick={goNext}>
                  Продължи <i className="fas fa-chevron-right"></i>
                </Button>
              </div>
            </FormGroup>
          </Form>
        )}
      </CascoCard>
      <MessageModal
        isOpen={contactModal.open}
        toggle={closeContactModal}
        messages={contactModal.messages}
      />
    </Layout>
  )
}