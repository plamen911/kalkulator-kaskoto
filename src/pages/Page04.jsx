import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Button,
  Col,
  Form, FormFeedback,
  FormGroup,
  Input,
  InputGroup,
  InputGroupText,
  Label,
  ListGroup,
  ListGroupItem,
  Row
} from 'reactstrap'

import { cartActions } from '../store/cart'
import Layout from '../components/layout/Layout'
import CascoCard from '../components/layout/CascoCard.jsx'
import MyClipLoader from '../components/ui/MyClipLoader.jsx'
import { parseErrors } from '../utils/utils.js'
import Requester from '../utils/Requester.js'
import MessageModal from '../components/ui/MessageModal.jsx'
import OrderDocuments from '../components/ui/OrderDocuments.jsx'
import StepProgress from '../components/ui/StepProgress.jsx'

// The fields that show their own error. Any other error goes to the contact window.
const visibleFields = ['client_names', 'id_number', 'address', 'phone', 'email']

export default () => {
  const cartData = useSelector(state => state.cart.data)
  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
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

  return (
    <Layout>
      <CascoCard>
        <StepProgress current={4}/>
        {loading ? (
          <MyClipLoader loading={loading}/>
        ) : (
          <Form onSubmit={goNext} noValidate>
            <Row>
              <Col md={6}>
                <FormGroup>
                  <Label for="client_names">
                    ИМЕНА
                  </Label>
                  <Input
                    type="text"
                    id="client_names"
                    name="client_names"
                    onChange={e => setClientNames(e.target.value)}
                    value={clientNames}
                    placeholder="Имена"
                    required={true}
                    invalid={errors.hasOwnProperty('client_names')}
                  />
                  <FormFeedback>
                    {errors.client_names}
                  </FormFeedback>
                </FormGroup>
                <FormGroup>
                  <Label for="id_number">
                    ЕГН
                  </Label>
                  <Input
                    type="number"
                    id="id_number"
                    name="id_number"
                    onChange={e => setIdNumber(e.target.value)}
                    value={idNumber}
                    placeholder="ЕГН"
                    required={true}
                    invalid={errors.hasOwnProperty('id_number')}
                  />
                  <FormFeedback>
                    {errors.id_number}
                  </FormFeedback>
                </FormGroup>
                <FormGroup>
                  <Label for="address">
                    АДРЕС ПО ЛИЧНА КАРТА
                  </Label>
                  <Input
                    type="text"
                    id="address"
                    name="address"
                    onChange={e => setAddress(e.target.value)}
                    value={address}
                    placeholder="Адрес"
                    required={true}
                    invalid={errors.hasOwnProperty('address')}
                  />
                  <FormFeedback>
                    {errors.address}
                  </FormFeedback>
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="phone">
                    ТЕЛЕФОН ЗА ВРЪЗКА
                  </Label>
                  <Input
                    type="tel"
                    id="phone"
                    name="phone"
                    onChange={e => setPhone(e.target.value)}
                    value={phone}
                    placeholder="Телефон"
                    required={true}
                    invalid={errors.hasOwnProperty('phone')}
                  />
                  <FormFeedback>
                    {errors.phone}
                  </FormFeedback>
                </FormGroup>
                <FormGroup>
                  <Label for="email">
                    E-MAIL
                  </Label>
                  <Input
                    type="email"
                    id="email"
                    name="email"
                    onChange={e => setEmail(e.target.value)}
                    value={email}
                    placeholder="E-mail"
                    required={true}
                    invalid={errors.hasOwnProperty('email')}
                  />
                  <FormFeedback>
                    {errors.email}
                  </FormFeedback>
                </FormGroup>
              </Col>
            </Row>
            <Row className="border-bottom pb-3 mb-3">
              <Col>
                <h4><i className="fas fa-list"></i> Допълнителни данни</h4>
                <ListGroup>
                  <ListGroupItem>
                    <Row>
                      <Col sm={8} md={9}>
                        1. Брой ключове, с които разполагате към момента
                      </Col>
                      <Col sm={4} md={3}>
                        <InputGroup>
                          <Input
                            type="number"
                            id="num_keys"
                            name="num_keys"
                            onChange={e => setNumKeys(e.target.value)}
                            value={numKeys}
                            placeholder="Бр. ключове"
                          />
                          <InputGroupText>
                            бр.
                          </InputGroupText>
                        </InputGroup>
                      </Col>
                    </Row>
                  </ListGroupItem>
                  <ListGroupItem>
                    <Row>
                      <Col sm={8} md={9}>
                        2. Брой дистанционни за алармената система, с които разполагате към момента
                      </Col>
                      <Col sm={4} md={3}>
                        <InputGroup>
                          <Input
                            type="number"
                            id="num_alarm_controls"
                            name="num_alarm_controls"
                            onChange={e => setNumAlarmControls(e.target.value)}
                            value={numAlarmControls}
                            placeholder="Бр. дистанционни"
                          />
                          <InputGroupText>
                            бр.
                          </InputGroupText>
                        </InputGroup>
                      </Col>
                    </Row>
                  </ListGroupItem>
                  <ListGroupItem>
                    <Row>
                      <Col sm={8} md={9} id="has-lost-keys-label">
                        3. Известно ли Ви е да са изгубвани (крадени) ключове и/или дистанционните за алармената с-ма и
                        имобилайзер, и/или свидетелството за регистрация на МПС?
                      </Col>
                      <Col sm={4} md={3}>
                        <div className="custom-control custom-radio custom-control-inline" role="radiogroup" aria-labelledby="has-lost-keys-label">
                          <FormGroup
                            check
                            inline
                          >
                            <Input
                              type="radio"
                              id="has-lost-keys-yes"
                              name="has_lost_keys"
                              value="1"
                              onChange={() => setHasLostKeys('1')}
                              checked={'1' === hasLostKeys}
                            />
                            <Label
                              for="has-lost-keys-yes"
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
                              id="has-lost-keys-no"
                              name="has_lost_keys"
                              value="0"
                              onChange={() => setHasLostKeys('0')}
                              checked={'0' === hasLostKeys}
                            />
                            <Label
                              for="has-lost-keys-no"
                              check
                            >
                              НЕ
                            </Label>
                          </FormGroup>
                        </div>
                      </Col>
                    </Row>
                  </ListGroupItem>
                  <ListGroupItem>
                    <Row>
                      <Col sm={8} md={9} id="past-theft-label">
                        4. Известно ли Ви е МПС да е било противозаконно отнемано или да е имало опити за кражбата му?
                      </Col>
                      <Col sm={4} md={3}>
                        <div className="custom-control custom-radio custom-control-inline" role="radiogroup" aria-labelledby="past-theft-label">
                          <FormGroup
                            check
                            inline
                          >
                            <Input
                              type="radio"
                              id="past-theft-yes"
                              name="past_theft"
                              value="1"
                              onChange={() => setPastTheft('1')}
                              checked={'1' === pastTheft}
                            />
                            <Label
                              for="past-theft-yes"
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
                              id="past-theft-no"
                              name="past_theft"
                              value="0"
                              onChange={() => setPastTheft('0')}
                              checked={'0' === pastTheft}
                            />
                            <Label
                              for="past-theft-no"
                              check
                            >
                              НЕ
                            </Label>
                          </FormGroup>
                        </div>
                      </Col>
                    </Row>
                  </ListGroupItem>
                  <ListGroupItem>
                    <Row>
                      <Col sm={8} md={9} id="future-pledge-label">
                        5. Ще бъде ли МПС обект на залог за получаване на кредит/заем?
                      </Col>
                      <Col sm={4} md={3}>
                        <div className="custom-control custom-radio custom-control-inline" role="radiogroup" aria-labelledby="future-pledge-label">
                          <FormGroup
                            check
                            inline
                          >
                            <Input
                              type="radio"
                              id="future-pledge-yes"
                              name="future_pledge"
                              value="1"
                              onChange={() => setFuturePledge('1')}
                              checked={'1' === futurePledge}
                            />
                            <Label
                              for="future-pledge-yes"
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
                              id="future-pledge-no"
                              name="future_pledge"
                              value="0"
                              onChange={() => setFuturePledge('0')}
                              checked={'0' === futurePledge}
                            />
                            <Label
                              for="future-pledge-no"
                              check
                            >
                              НЕ
                            </Label>
                          </FormGroup>
                        </div>
                      </Col>
                    </Row>
                  </ListGroupItem>
                </ListGroup>
              </Col>
            </Row>
            <section className="casco-order-review">
              <h4>Преглед и потвърждение</h4>
              <OrderDocuments initialData={cartData.initial_data} onOpenContract={openContract}/>
              <FormGroup check className="casco-order-consent">
                <Input
                  type="checkbox"
                  id="personal-data-consent"
                  checked={personalDataConsent}
                  onChange={event => {
                    setPersonalDataConsent(event.target.checked)
                    if (event.target.checked) {
                      setErrors(({ personalDataConsent, ...remaining }) => remaining)
                    }
                  }}
                  invalid={Boolean(errors.personalDataConsent)}
                  aria-describedby={errors.personalDataConsent ? 'casco-consent-error' : undefined}
                />
                <Label for="personal-data-consent" check>
                  Съгласявам се ДЖЕНЕРАЛ БРОКЕР КЛУБ ООД да обработва личните ми данни за застрахователно обслужване.
                </Label>
                <FormFeedback id="casco-consent-error" role="alert">
                  {errors.personalDataConsent}
                </FormFeedback>
              </FormGroup>
              <p className="casco-order-confirmation">
                Със заявката потвърждавате договора за възлагане и че сте запознати с информацията по чл. 325 КЗ.
              </p>
              <div className="casco-order-actions">
                <Button color="light" type="submit" className="casco-order-send">
                  Изпрати заявка за полица
                </Button>
                <Button type="button" className="casco-order-back" onClick={goBack}>Назад</Button>
              </div>
            </section>
          </Form>
        )}
      </CascoCard>
      <MessageModal
        isOpen={contactMessages.length > 0}
        toggle={() => setContactMessages([])}
        messages={contactMessages}
      />
    </Layout>
  )
}
