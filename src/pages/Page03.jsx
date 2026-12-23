import { useDispatch, useSelector } from 'react-redux'

import { cartActions } from '../store/cart'
import NavButtons from '../components/ui/NavButtons'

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
      <h2 className="heading uppercase">Данни за МПС</h2>
      <dl className="divide-y divide-black/[.125] rounded-md bg-white text-[#212529]">
        {rows.map(([label, field]) => (
          <div key={field} className="grid grid-cols-2 gap-3 px-4 py-2 min-[360px]:grid-cols-[minmax(0,1fr)_minmax(min-content,1fr)] sm:gap-6">
            <dt className="min-w-0 uppercase">{label}</dt>
            <dd className="min-w-0 break-words">{vehicle[field] || ''}</dd>
          </div>
        ))}
      </dl>
      <NavButtons onBack={() => goTo(2)} onNext={() => goTo(4)}/>
    </>
  )
}
