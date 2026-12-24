import { expect, test } from '@playwright/test'
import { choose, fillClient, fillVehicle, goToStep, mockApi, next, sendOrder } from './mock-api'

test('sends the order with what the client chose', async ({ page }) => {
  const api = await mockApi(page)
  await goToStep(page, 5)
  expect(api.lookups).toEqual([{ reg_no: 'EH1234AB', reg_cert_no: '123456789' }])
  expect(api.orders).toEqual([{
    insurance_id: 1, insurance_amount: 3579.04, insurance_type: 'trusted_service',
    discount_price: 234.16, standard_price: 292.7,
    vehicle_id: 123456, usage_id: 1, wheel_position: 2, cabriolet: 2, taxi_training: 2,
    client_names: 'Тест Тестов', id_number: '8001010008', address: 'Плевен, ул. Тестова 1',
    phone: '0888000000', email: 'test@example.com', num_keys: '', num_alarm_controls: '',
    has_lost_keys: '0', past_theft: 0, future_pledge: 0,
    personal_data_consent: true, broker_mandate_confirmed: true, broker_info_acknowledged: true,
  }])
  await expect(page.getByText('0001261221')).toBeVisible()
})

test('does not send an order without the consent', async ({ page }) => {
  const api = await mockApi(page)
  await goToStep(page, 4)
  await fillClient(page)
  await sendOrder(page)
  await expect(page.getByText('Моля, потвърдете съгласието за обработване на личните данни.')).toBeVisible()
  expect(api.orders).toHaveLength(0)
})

test('a right-hand drive car opens the help window', async ({ page }) => {
  const api = await mockApi(page)
  await goToStep(page, 2)
  await fillVehicle(page)
  await choose(page, 'wheel_position-yes')
  await next(page).click()
  await expect(page.getByText('Автомобили с десен волан не се застраховат по този продукт.')).toBeVisible()
  expect(api.lookups).toHaveLength(0)
})

test('page 2 asks for the usage', async ({ page }) => {
  const api = await mockApi(page)
  await goToStep(page, 2)
  await page.locator('#reg_no').fill('EH1234AB')
  await page.locator('#reg_cert_no').fill('123456789')
  await next(page).click()
  await expect(page.getByText('Моля, изберете предназначение на автомобила.')).toBeVisible()
  expect(api.lookups).toHaveLength(0)
})

test('shows field errors under the fields', async ({ page }) => {
  await mockApi(page, { order: { status: 422, body: { errors: { phone: ['Невалиден телефон.'] } } } })
  await goToStep(page, 4)
  await fillClient(page)
  await page.locator('#personal-data-consent').check()
  await sendOrder(page)
  await expect(page.locator('#phone-error')).toHaveText('Невалиден телефон.')
  await expect(page.locator('#phone')).toHaveAttribute('aria-describedby', 'phone-error')
})

test('answers survive going back', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 4)
  await fillClient(page)
  await page.locator('#num_keys').fill('2')
  await choose(page, 'has_lost_keys-yes')
  await page.getByRole('button', { name: /^Назад/i }).click()
  await page.getByText('OCTAVIA').waitFor()
  await next(page).click()
  await expect(page.locator('#client_names')).toHaveValue('Тест Тестов')
  await expect(page.locator('#num_keys')).toHaveValue('2')
  await expect(page.locator('#has_lost_keys-yes')).toBeChecked()
})

test('choices work with the keyboard', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 2)
  await page.locator('#cabriolet-no').focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#cabriolet-yes')).toBeChecked()
})

test('an API error for a hidden field opens the help window', async ({ page }) => {
  await mockApi(page, { order: { status: 422, body: { errors: { vehicle_id: ['Данните са изтекли.'] } } } })
  await goToStep(page, 4)
  await fillClient(page)
  await page.locator('#personal-data-consent').check()
  await sendOrder(page)
  const help = page.getByRole('dialog')
  await expect(help.getByText('Данните са изтекли.')).toBeVisible()
  await expect(help.getByText('office@example.com')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(help).toBeHidden()
  await expect(page.locator('#client_names')).toHaveValue('Тест Тестов')
})

test('after the order „Готово“ starts again', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 5)
  await page.getByRole('button', { name: 'Готово' }).click()
  await expect(page.locator('#priceSelect')).toHaveText('Изберете стойност')
})
