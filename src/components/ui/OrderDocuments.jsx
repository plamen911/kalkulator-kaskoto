import { IconChevronRight, IconFileText } from '@tabler/icons-react'

// The look of this list is the client's own design, not the home insurance calculator's.
const Row = ({ as: Tag = 'a', children, ...props }) => (
  <Tag className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 py-[.8rem] text-left text-primary hover:text-primary-dark hover:underline focus-visible:underline" {...props}>
    <IconFileText size={19} aria-hidden="true"/>
    <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
    <IconChevronRight size={17} aria-hidden="true"/>
  </Tag>
)

const DocumentRow = ({ document }) => (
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
    <section className="rounded-xl bg-[#fcfbfb] px-4 pb-2 pt-4 text-[#292328]" aria-labelledby="documents-title">
      <h4 id="documents-title" className="mb-2 text-xl font-medium leading-tight">Документи</h4>
      <div className="divide-y divide-gray-300">
        {mainLinks.map(link => <DocumentRow key={link.href} document={link}/>)}
        <Row as="button" type="button" onClick={onOpenContract}>Електронен договор за възлагане</Row>
      </div>
      {otherLinks.length > 0 && (
        <details className="border-t border-[#ebe0e2] py-[.65rem]">
          <summary className="cursor-pointer text-primary">Други документи</summary>
          <div className="divide-y divide-gray-300">
            {otherLinks.map(link => <DocumentRow key={link.href} document={link}/>)}
          </div>
        </details>
      )}
    </section>
  )
}
