import { useDispatch, useSelector } from 'react-redux'

import { cartActions } from '../store/cart'
import NavButtons from '../components/ui/NavButtons'
import PageTitle from '../components/ui/PageTitle'

const rows = [
  ['Регистрационен номер', 'reg_no'],
  ['Номер на талон', 'cert_no'],
  ['Марка', 'brand'],
  ['Модел', 'model'],
  ['Номер на шаси', 'chassis'],
  ['Вид МПС', 'vehicle_type'],
  ['Брой места', 'seats_num'],
  ['Цвят', 'vehicle_color'],
  ['Вид боя', 'vehicle_paint_type'],
  ['Вид регистрация', 'vehicle_reg_type'],
  ['Предназначение', 'vehicle_usage'],
  ['Вид гориво', 'vehicle_fuel_type'],
  ['Кубатура', 'ccm_ton'],
  ['Мощност (к. с.)', 'engine_power'],
  ['Общо тегло (кг.)', 'tonage'],
  ['Дата на първа регистрация', 'first_reg'],
]

export default () => {
  const vehicle = useSelector(state => state.cart.data.vehicle)
  const dispatch = useDispatch()
  const goTo = step => dispatch(cartActions.update({ step }))

  return (
    <>
      <PageTitle>Преглед МПС</PageTitle>
      <section className="bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-base sm:text-lg font-medium text-gray-800 mb-2 sm:mb-3">Данни за МПС</h3>
        <dl className="p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-2 sm:space-y-3">
          {rows.map(([label, field]) => (
            <div key={field} className="flex flex-col sm:flex-row sm:items-center border-b border-gray-200 py-2 text-gray-800 text-sm sm:text-base">
              <dt className="pr-2 font-medium mb-0.5 sm:mb-0 sm:w-1/3">{label}:</dt>
              <dd className="font-semibold sm:w-2/3 break-words">{vehicle[field] || 'Не е посочено'}</dd>
            </div>
          ))}
        </dl>
      </section>
      <NavButtons onBack={() => goTo(2)} onNext={() => goTo(4)}/>
    </>
  )
}
