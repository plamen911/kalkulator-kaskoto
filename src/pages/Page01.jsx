import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  IconUserShield,
  IconCarCrash,
  IconCarSuv,
  IconParking,
  IconCarCrane,
  IconCarGarage,
} from '@tabler/icons-react'

import { cartActions } from '../store/cart'
import Requester from '../utils/Requester'
import { formatCurrency } from '../utils/utils'
import { ArrowUp, Check, ChevronRight } from '../components/ui/icons'
import InfoButton from '../components/ui/InfoButton'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const OfferName = ({ offer }) => {
  const words = offer.label.split(' ')
  const lastWord = words.pop()

  return (
    <span className="font-bold text-primary">
      {words.join(' ')} {/* Keeps the icon on the line of the last word */}
      <span className="whitespace-nowrap">
        {lastWord}
        <span className="whitespace-normal font-normal"><InfoButton title={offer.label}>{offer.explanation}</InfoButton></span>
      </span>
    </span>
  )
}

const ChooseButton = ({ offer, onChoose, className = '' }) => (
  <button type="button" onClick={onChoose} aria-label={`Избери „${offer.label}“`}
    className={`whitespace-nowrap rounded-md border border-[whitesmoke] bg-primary px-3 py-1.5 text-white hover:bg-black focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/50 ${className}`}>
    Избери <ChevronRight/>
  </button>
)

export default () => {
  const cartData = useSelector(state => state.cart.data)
  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setLoadFailed(false)
    try {
      const data = await Requester.loadInitialData()
      dispatch(cartActions.update({initial_data: data}))
    } catch {
      setLoadFailed(true)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (!cartData || !cartData.initial_data || cartData.initial_data.amounts.length === 0) {
      fetchData()
    }
  }, [])

  const chooseAmount = amount => {
    dispatch(cartActions.update({
      selected_price: cartData.initial_data.amounts.find(item => String(item.insurance_amount) === amount) ?? null,
    }))
  }

  const chooseOffer = insuranceType => {
    const payload = {
      step: 2,
      insurance_id: cartData.selected_price.insurance_id,
      insurance_amount: cartData.selected_price.insurance_amount,
      insurance_type: insuranceType,
      discount_price: cartData.selected_price[insuranceType].discount_price,
      standard_price: cartData.selected_price[insuranceType].standard_price,
    }

    dispatch(cartActions.update(payload))
  }

  const offers = [
    {
      type: 'expert_evaluation',
      label: 'По Експертна оценка',
      explanation: 'Застрахователната компания оценява щетите по автомобила и изплаща обезщетение в брой или по банков път. Клиентът сам се договаря и разплаща с избран от него сервиз за ремонт на автомобила.',
    },
    {
      type: 'trusted_service',
      label: 'С право на Доверен сервиз',
      explanation: 'Застрахователната компания се разплаща директно с автосервиза, който ремонтира автомобила. В този случай няма риск за клиента обезщетението да не е достатъчно за покриване на щетите.',
    },
  ]

  const features = [
    {Icon: IconUserShield, title: 'Без завишение', subtitle: 'за млад водач'},
    {Icon: IconCarCrash, title: 'Без завишение', subtitle: 'при щета'},
    {Icon: IconCarSuv, title: 'Без завишение', subtitle: 'за марки'},
    {Icon: IconParking, title: '3 щети на паркинг', subtitle: 'без документ'},
    {Icon: IconCarCrane, title: 'Пътна помощ', subtitle: 'до 100 км'},
    {Icon: IconCarGarage, title: 'Доверен сервиз', subtitle: 'в цялата страна'},
  ]

  const discountPercents = cartData && cartData.initial_data && +cartData.initial_data.discount_percents

  if (loading) return <LoadingSpinner className="text-primary"/>

  if (loadFailed) {
    return (
      <div className="py-12 text-center" role="alert">
        <p>В момента не можем да заредим цените. Моля, опитайте отново след малко.</p>
        <button type="button" onClick={fetchData} className="mt-4 rounded-md bg-primary px-3 py-1.5 text-white hover:bg-black">
          Опитай отново
        </button>
      </div>
    )
  }

  const selectedPrice = cartData.selected_price

  return (
    <>
      <div className="rounded-md bg-primary px-3 py-2 text-white">
        <label htmlFor="priceSelect" className="mb-2 block text-center text-sm">
          За лек автомобил до 9 места и товарен до 3.5 тона
        </label>
        <select id="priceSelect" value={selectedPrice?.insurance_amount ?? ''} onChange={event => chooseAmount(event.target.value)}
          className="field field-select rounded-lg py-2 pl-4 text-xl leading-normal">
          <option value="">Изберете стойност</option>
          {(cartData.initial_data?.amounts ?? []).map(({ insurance_amount: amount }) => (
            <option key={amount} value={amount}>{formatCurrency(amount)}</option>
          ))}
        </select>
        {!selectedPrice && (
          <div className="mt-2 flex justify-between px-4 text-xl leading-none">
            <ArrowUp className="blink-up"/>
            <ArrowUp className="blink-up"/>
          </div>
        )}
      </div>

      {!selectedPrice && (
        <section className="mt-6 text-center">
          <h2 className="heading font-bold text-[#4b4f54]">Пълно Каско</h2>
          <p className="mb-2 font-bold leading-tight text-primary">Под 2 &euro; на ден</p>
          <p className="mb-6 text-sm leading-normal text-[#6c757d]">Изберете няколко стойности и сравнете цените.</p>
          <div className="grid grid-cols-3 gap-4">
            {features.map(feature => (
              <div key={feature.title + feature.subtitle}>
                <div className="mx-auto mb-2 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-primary/[.08] text-primary">
                  <feature.Icon size={36} stroke={1.5}/>
                </div>
                <div className="flex min-h-[2.5em] items-end justify-center text-sm font-bold leading-tight text-primary">{feature.title}</div>
                <div className="text-sm leading-tight text-[#6c757d]">{feature.subtitle}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {selectedPrice && (
        <div className="px-1 md:px-3">
          <table className="mb-4 mt-4 hidden w-full text-left md:table">
            <thead className="align-bottom">
              <tr className="border-b border-[#dee2e6]">
                <th scope="col" className="p-2">Начин на обезщетяване</th>
                <th scope="col" className="p-2">Стандартна цена</th>
                <th scope="col" className="p-2 text-xl font-medium leading-tight">Цена с {discountPercents}% ОТСТЪПКА</th>
                <td/>
              </tr>
            </thead>
            <tbody className="align-top">
              {offers.map(offer => (
                <tr key={offer.type} className="border-b border-[#dee2e6]">
                  <td className="p-2"><OfferName offer={offer}/></td>
                  <td className="whitespace-nowrap p-2">{formatCurrency(selectedPrice[offer.type].standard_price)}</td>
                  <td className="whitespace-nowrap p-2 text-xl font-medium leading-tight text-primary">
                    <span className="pulse">{formatCurrency(selectedPrice[offer.type].discount_price)}</span>
                  </td>
                  <td className="p-2 text-right"><ChooseButton offer={offer} onChoose={() => chooseOffer(offer.type)}/></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 md:hidden">
            {offers.map(offer => (
              <div key={offer.type} className="mb-4 rounded-md border border-[#dee2e6] p-4">
                <div className="mb-2"><OfferName offer={offer}/></div>
                <p className="mb-1">Стандартна цена: {formatCurrency(selectedPrice[offer.type].standard_price)}</p>
                <p className="mb-4">
                  {discountPercents}% ОТСТЪПКА: <span className="pulse font-bold text-primary">{formatCurrency(selectedPrice[offer.type].discount_price)}</span>
                </p>
                <ChooseButton offer={offer} onChoose={() => chooseOffer(offer.type)} className="w-full"/>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-[#6c757d]">* В посочените цени е включен 2% данък върху застрахователните премии.</p>
          <ul aria-label="Документи" className="mt-6 divide-y divide-black/[.125] rounded-md border border-black/[.125]">
            {cartData.initial_data.documents.map(document => (
              <li key={document.href} className="px-4 py-2 text-primary [overflow-wrap:anywhere]">
                <a href={document.href} target="_blank" rel="noopener noreferrer" className="underline"><Check/> {document.text}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
