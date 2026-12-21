import { CheckIcon } from './icons'

export default ({ document }) => (
  <a href={document.href} target="_blank" rel="noopener noreferrer"
    className="flex w-full items-center py-3 sm:py-2 text-left text-primary hover:text-primary-dark transition-colors duration-150 text-sm sm:text-base">
    <CheckIcon className="text-primary mr-3 flex-shrink-0 h-6 w-6 sm:h-5 sm:w-5"/>
    <span className="min-w-0 underline [overflow-wrap:anywhere]">{document.text}</span>
  </a>
)
