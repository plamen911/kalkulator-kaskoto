import { IconChevronRight, IconFileText } from '@tabler/icons-react'
import { ListGroup, ListGroupItem } from 'reactstrap'

function DocumentItem ({ children, ...props }) {
  return (
    <ListGroupItem action className="casco-document" {...props}>
      <IconFileText size={19} aria-hidden="true"/>
      <span>{children}</span>
      <IconChevronRight size={17} aria-hidden="true"/>
    </ListGroupItem>
  )
}

const DocumentLink = ({ document }) => (
  <DocumentItem tag="a" href={document.href} target="_blank" rel="noopener noreferrer">{document.text}</DocumentItem>
)

// The API's own contract link is the old, blank contract; onOpenContract shows the one the client will get.
const isContract = link => /\/orders\/contracts\/preview\/?$/.test(link.href.split(/[?#]/, 1)[0])
const isConsumerInfo = link => /чл\.\s*325/u.test(link.text)

export default ({ initialData, onOpenContract }) => {
  const links = initialData.agreements.flatMap(agreement => agreement.links ?? [])
  const mainLinks = [...initialData.documents].reverse().concat(links.filter(isConsumerInfo))
  const otherLinks = links.filter(link => !isContract(link) && !isConsumerInfo(link))

  return (
    <section className="casco-order-documents" aria-labelledby="casco-documents-heading">
      <h5 id="casco-documents-heading">Документи</h5>
      <ListGroup flush>
        {mainLinks.map(link => <DocumentLink key={link.href} document={link}/>)}
        <DocumentItem tag="button" type="button" onClick={onOpenContract}>
          Електронен договор за възлагане
        </DocumentItem>
      </ListGroup>
      {otherLinks.length > 0 && (
        <details className="casco-other-documents">
          <summary>Други документи</summary>
          <ListGroup flush>
            {otherLinks.map(link => <DocumentLink key={link.href} document={link}/>)}
          </ListGroup>
        </details>
      )}
    </section>
  )
}
