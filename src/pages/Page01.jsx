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
import { ArrowUp } from '../components/ui/icons'
import InfoButton from '../components/ui/InfoButton'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import DocumentLink from '../components/ui/DocumentLink'
import Select from '../components/ui/Select'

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
      selected_price: cartData.initial_data.amounts.find(item => item.insurance_amount === amount) ?? null,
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

  if (loading) return <LoadingSpinner/>

  if (loadFailed) {
    return (
      <div className="flex justify-center items-center h-64" role="alert">
        <div className="bg-red-900/20 border border-red-300/30 rounded-lg p-4 max-w-md text-center">
          <p>В момента не можем да заредим цените. Моля, опитайте отново след малко.</p>
          <button type="button" onClick={fetchData} className="px-4 py-2 mt-4 bg-white text-primary rounded-full hover:bg-gray-100 transition-colors">
            Опитай отново
          </button>
        </div>
      </div>
    )
  }

  const selectedPrice = cartData.selected_price

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <label id="priceSelect-label" htmlFor="priceSelect" className="block text-sm sm:text-base font-medium text-white mb-1 sm:mb-2 text-center">
          За лек автомобил до 9 места и товарен до 3.5 тона
        </label>
        <Select
          id="priceSelect"
          labelId="priceSelect-label"
          value={selectedPrice?.insurance_amount ?? ''}
          onChange={chooseAmount}
          placeholder="Изберете стойност"
          options={(cartData.initial_data?.amounts ?? []).map(({ insurance_amount: value }) => ({ value, label: formatCurrency(value) }))}
        />
        {!selectedPrice && (
          <div className="mt-2 flex justify-between px-3">
            <ArrowUp className="blink-up h-6 w-6"/>
            <ArrowUp className="blink-up h-6 w-6"/>
          </div>
        )}
      </div>

      {!selectedPrice && (
        <section className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm text-center">
          <h3 className="text-lg font-semibold text-gray-800">Пълно Каско</h3>
          <p className="font-semibold text-primary">Под 2 &euro; на ден</p>
          <p className="mt-1 text-sm text-gray-600">Изберете няколко стойности и сравнете цените.</p>
          <div className="mt-5 grid grid-cols-3 gap-x-2 gap-y-5">
            {features.map(feature => (
              <div key={feature.title + feature.subtitle}>
                <div className="mx-auto mb-2 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-primary/10 text-primary">
                  <feature.Icon size={36} stroke={1.5}/>
                </div>
                <div className="text-sm font-semibold leading-tight text-primary">{feature.title}</div>
                <div className="text-sm leading-tight text-gray-600">{feature.subtitle}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {selectedPrice && (
        <>
          <section className="bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-base sm:text-lg font-medium text-gray-800 mb-2 sm:mb-3">Изберете начин на обезщетяване</h3>
            <div className="space-y-2 sm:space-y-3">
              {offers.map(offer => (
                <div key={offer.type} className="relative">
                  <button
                    type="button"
                    onClick={() => chooseOffer(offer.type)}
                    className="flex w-full min-w-0 flex-col justify-between gap-1 rounded-lg min-[360px]:flex-row min-[360px]:items-center min-[360px]:gap-2 border border-gray-300 bg-gray-100 py-3 pl-3 pr-12 text-left hover:bg-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:py-4 sm:pl-4 sm:pr-16"
                  >
                    <span className="font-semibold text-gray-800">{offer.label}</span>
                    <span className="shrink-0 min-[360px]:text-right">
                      <del className="block whitespace-nowrap text-xs text-gray-600">{formatCurrency(selectedPrice[offer.type].standard_price)}</del>
                      <span className="block whitespace-nowrap font-semibold text-primary">{formatCurrency(selectedPrice[offer.type].discount_price)}</span>
                      <span className="block text-xs text-gray-600">с {discountPercents}% отстъпка</span>
                    </span>
                  </button>
                  {/* Over the card, not in it: a button cannot hold another button */}
                  <div className="absolute inset-y-0 right-0.5 my-auto h-11 sm:right-2">
                    <InfoButton title={offer.label}>{offer.explanation}</InfoButton>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-gray-600">* В посочените цени е включен 2% данък върху застрахователните премии.</p>
          </section>
          <section className="p-3 sm:p-4 bg-gray-50 rounded-lg border border-gray-200" aria-label="Документи">
            <div className="space-y-2">
              {cartData.initial_data.documents.map(document => <DocumentLink key={document.href} document={document}/>)}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
