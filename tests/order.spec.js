import { expect, test } from '@playwright/test'
import { fillClient, fillVehicle, goToStep, mockApi, sendOrder } from './mock-api'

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
  await page.locator('#wheel-position-yes').check({ force: true })
  await page.getByRole('button', { name: /^Продължи/i }).click()
  await expect(page.getByText('Автомобили с десен волан не се застраховат по този продукт.')).toBeVisible()
  expect(api.lookups).toHaveLength(0)
})
