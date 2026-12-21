import { CheckIcon } from './icons'

const rowClassName = 'flex w-full items-center py-3 sm:py-2 text-left text-primary hover:text-primary-dark transition-colors duration-150 text-sm sm:text-base'

const Row = ({ as: Tag = 'a', children, ...props }) => (
  <Tag className={rowClassName} {...props}>
    <CheckIcon className="text-primary mr-3 flex-shrink-0 h-6 w-6 sm:h-5 sm:w-5"/>
    <span className="min-w-0 underline [overflow-wrap:anywhere]">{children}</span>
  </Tag>
)

export const DocumentLink = ({ document }) => (
  <Row href={document.href} target="_blank" rel="noopener noreferrer">{document.text}</Row>
)

// The API's own contract link is the old, blank contract; onOpenContract shows the one the client will get.
const isContract = link => /\/orders\/contracts\/preview\/?$/.test(link.href.split(/[?#]/, 1)[0])
const isConsumerInfo = link => /чл\.\s*325/u.test(link.text)

export default ({ initialData, onOpenContract }) => {
  const links = initialData.agreements.flatMap(agreement => agreement.links ?? [])
  const mainLinks = [...initialData.documents].reverse().concat(links.filter(isConsumerInfo))
  const otherLinks = links.filter(link => !isContract(link) && !isConsumerInfo(link))

  return (
    <section className="mb-4 p-3 sm:p-4 bg-gray-50 rounded-lg border border-gray-200 text-gray-900" aria-labelledby="documents-title">
      <h3 id="documents-title" className="text-lg font-semibold">Документи</h3>
      <div className="space-y-2">
        {mainLinks.map(link => <DocumentLink key={link.href} document={link}/>)}
        <Row as="button" type="button" onClick={onOpenContract}>Електронен договор за възлагане</Row>
      </div>
      {otherLinks.length > 0 && (
        <details className="mt-2 text-sm">
          <summary className="min-h-11 cursor-pointer py-3 font-medium text-primary">Други документи</summary>
          <div className="space-y-2">
            {otherLinks.map(link => <DocumentLink key={link.href} document={link}/>)}
          </div>
        </details>
      )}
    </section>
  )
}
