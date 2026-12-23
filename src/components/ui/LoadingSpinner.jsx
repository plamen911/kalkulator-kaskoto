export default ({ message = 'Зареждане на данни...', className = 'text-white' }) => (
  <div className={`py-4 text-center ${className}`} role="status">
    <div className="mx-auto mb-4 h-[150px] w-[150px] animate-spin rounded-full border-2 border-current border-b-transparent"/>
    <p>{message}</p>
  </div>
)
