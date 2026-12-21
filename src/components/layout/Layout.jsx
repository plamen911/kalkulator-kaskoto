import BrandHeader from './BrandHeader'
import InstallCalculatorButton from '../ui/InstallCalculatorButton'

// The page frame of the home insurance calculator (App.jsx in propcalc-client).
export default ({ children }) => (
  <div className="flex flex-col min-h-screen bg-gray-50">
    <main className="flex-1 py-1 px-4 sm:px-6">
      <div className="container mx-auto max-w-3xl">
        <BrandHeader/>
        <InstallCalculatorButton/>
        <div className="transition-transform duration-300 ease-in-out hover:scale-[1.01]">
          {children}
        </div>
      </div>
    </main>
  </div>
)
