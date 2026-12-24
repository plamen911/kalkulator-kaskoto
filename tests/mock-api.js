// A stand-in for the Каското API (KaskotoController in calc-api). Nothing here reaches a real server.
const price = (standard, discount) => ({ standard_price: standard, discount_price: discount })

export const offers = {
  our_broker_name: 'ЗАСТРАХОВАЙТЕ С ДАЙКЕ',
  our_office_name: 'ДЖЕНЕРАЛ БРОКЕР КЛУБ ООД',
  our_office_email: 'office@example.com',
  our_office_phone1: '+359 888 000 001',
  our_office_phone2: '+359 888 000 002',
  discount_percents: '20.00',
  amounts: [
    { insurance_id: 1, discount_percents: 20, insurance_amount: '3579.04',
      trusted_service: price('292.70', '234.16'), expert_evaluation: price('186.44', '149.15') },
    { insurance_id: 2, discount_percents: 20, insurance_amount: '4090.34',
      trusted_service: price('330.00', '264.00'), expert_evaluation: price('210.00', '168.00') },
  ],
  vehicle_usages: { 1: 'Лични нужди' },
  documents: [{ text: 'Общи условия', href: 'https://example.com/terms.pdf' }],
  agreements: [{ links: [{ text: 'Информация по чл. 325 КЗ', href: 'https://example.com/325.pdf' }] }],
}

const vehicleAnswer = {
  status: 201,
  body: {
    id: 123456, reg_no: 'EH1234AB', cert_no: '123456789', brand: 'SKODA', model: 'OCTAVIA',
    chassis: 'TMBAB000000000001', tonage: '1900', seats_num: 5, ccm_ton: '1968', engine_power: '150',
    first_reg: '01.02.2018', vehicle_type: 'Лек автомобил', vehicle_color: 'Син',
    vehicle_paint_type: 'Металик', vehicle_reg_type: 'Постоянна', vehicle_usage: 'Лични нужди',
    vehicle_fuel_type: 'Дизел',
  },
}
const orderAnswer = { status: 201, body: { order_num: '0001261221', documents: [] } }

export async function mockApi (page, { initial = offers, offersFail = false, vehicle = vehicleAnswer, order = orderAnswer } = {}) {
  const received = { orders: [], lookups: [] }
  const answer = (route, { status, body }) => route.fulfill({ status, json: body })

  await page.route(/daike\.eu|zastrahovaite\.com/, route => route.abort())
  await page.route('**/api/kaskoto**', route => (
    offersFail ? route.abort() : answer(route, { status: 200, body: initial })
  ))
  await page.route('**/api/kaskoto/vehicle', route => {
    received.lookups.push(route.request().postDataJSON())
    return answer(route, vehicle)
  })
  await page.route('**/api/kaskoto/order', route => {
    received.orders.push(route.request().postDataJSON())
    return answer(route, order)
  })
  return received
}

export const choose = (page, id) => page.locator('label').filter({ has: page.locator('#' + id) }).click()

// Opens one of our own dropdowns (components/ui/Select.jsx) and picks an option.
export const pick = async (page, id, option) => {
  await page.locator('#' + id).click()
  await page.getByRole('option', { name: option }).click()
}

export const pickAmount = page => pick(page, 'priceSelect', /3\s?579,04/)
export const offer = (page, name) => page.getByRole('button', { name: `Избери „${name}“` })
export const chooseTrustedService = page => offer(page, 'С право на Доверен сервиз').click()

export const next = page => page.getByRole('button', { name: /^Продължи/i })

export const fillVehicle = async page => {
  await page.locator('#reg_no').fill('EH1234AB')
  await page.locator('#reg_cert_no').fill('123456789')
  await pick(page, 'usage_id', 'Лични нужди')
}

export const fillClient = async page => {
  await page.locator('#client_names').fill('Тест Тестов')
  await page.locator('#id_number').fill('8001010008')
  await page.locator('#address').fill('Плевен, ул. Тестова 1')
  await page.locator('#phone').fill('0888000000')
  await page.locator('#email').fill('test@example.com')
}

export const sendOrder = page => page.getByRole('button', { name: 'Изпрати заявка за полица' }).click()

// Opens the calculator and goes to page `step`, filling in valid data on the way.
export async function goToStep (page, step) {
  await page.goto('/')
  await page.locator('#priceSelect').waitFor()
  if (step === 1) return
  await pickAmount(page)
  await chooseTrustedService(page)
  await page.locator('#reg_no').waitFor()
  if (step === 2) return
  await fillVehicle(page)
  await next(page).click()
  await page.getByText('OCTAVIA').waitFor()
  if (step === 3) return
  await next(page).click()
  await page.locator('#client_names').waitFor()
  if (step === 4) return
  await fillClient(page)
  await page.locator('#personal-data-consent').check()
  await sendOrder(page)
  await page.getByText('Заявката е приета').waitFor()
}
