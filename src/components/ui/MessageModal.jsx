import { useSelector } from 'react-redux'
import { Modal, ModalBody } from 'reactstrap'

export default ({ isOpen, toggle, messages = [], title = 'Нека Ви помогнем!' }) => {
  const initialData = useSelector(state => state.cart.data.initial_data)

  const brokerName = initialData?.our_broker_name
  const officeName = initialData?.our_office_name
  const phones = [initialData?.our_office_phone1, initialData?.our_office_phone2].filter(Boolean)
  const email = initialData?.our_office_email

  return (
    <Modal isOpen={isOpen} toggle={toggle} centered className="message-modal">
      <ModalBody className="text-center p-4">
        <div className="message-modal-icon mb-3">
          <i className="fas fa-headset"></i>
        </div>

        <h5 className="company-color fw-bold mb-3">
          {title}
        </h5>

        {messages.map((message, i) => (
          <p key={i} className="text-muted mb-2">
            {message}
          </p>
        ))}

        <div className="message-modal-contact mt-4 text-start">
          <div className="text-center mb-3">
            <div className="small text-muted mb-1">
              Свържете се с нас за съдействие:
            </div>
            {brokerName && (
              <div className="company-color fw-bold">{brokerName}</div>
            )}
            {officeName && (
              <div className="small text-muted">{officeName}</div>
            )}
          </div>

          {phones.map((phone, i) => (
            <a
              key={i}
              href={`tel:${phone}`}
              className="casco-btn message-modal-call text-center mb-2"
            >
              <i className="fas fa-phone"></i> {phone}
            </a>
          ))}

          {email && (
            <div className="text-center mt-2">
              <a href={`mailto:${email}`} className="message-modal-email">
                <i className="fas fa-envelope"></i> {email}
              </a>
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn btn-link text-muted text-decoration-none mt-3"
          onClick={toggle}
        >
          Затвори
        </button>
      </ModalBody>
    </Modal>
  )
}
