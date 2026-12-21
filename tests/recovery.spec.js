import { expect, test } from '@playwright/test'
import { choose, fillClient, goToStep, mockApi, next, pickAmount, sendOrder } from './mock-api'

const phone = { width: 375, height: 667 }
const refused = errors => ({ order: { status: 422, body: { errors } } })

test('a refused order shows its first error on a phone', async ({ page }) => {
  await page.setViewportSize(phone)
  await mockApi(page, refused({ email: ['Въведете валиден имейл.'], id_number: ['Въведете валидно ЕГН или ЛНЧ.'] }))
  await goToStep(page, 4)
  await fillClient(page)
  await page.locator('#personal-data-consent').check()
  await sendOrder(page)
  await expect(page.locator('#id_number-error')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('#id_number')).toBeFocused()
  // A later change to the form must not move the client again
  await page.locator('#personal-data-consent').uncheck()
  await page.locator('#personal-data-consent').check()
  await expect(page.locator('#id_number')).not.toBeFocused()
})

test('page 2 shows its first error on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 500 })
  await mockApi(page)
  await goToStep(page, 2)
  await next(page).click()
  await expect(page.locator('#reg_no-error')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('#reg_no')).toBeFocused()
})

test('a missing consent is shown on a phone', async ({ page }) => {
  await page.setViewportSize(phone)
  await mockApi(page)
  await goToStep(page, 4)
  await sendOrder(page)
  await expect(page.getByText('Моля, потвърдете съгласието')).toBeInViewport({ ratio: 0.99 })
})

test('page 2 keeps what was typed when the client goes back to the prices', async ({ page }) => {
  const api = await mockApi(page)
  await goToStep(page, 3)
  await page.getByRole('button', { name: /^Назад/i }).click()
  await page.locator('#reg_no').fill('CB9999AA')
  await choose(page, 'cabriolet-yes')
  await page.getByRole('button', { name: /^Назад/i }).click()
  await page.getByRole('button', { name: /^С право на доверен сервиз/i }).click()
  await expect(page.locator('#reg_no')).toHaveValue('CB9999AA')
  await expect(page.locator('#reg_cert_no')).toHaveValue('123456789')
  await expect(page.locator('#usage_id')).toHaveText('Лични нужди')
  await expect(page.locator('#cabriolet-yes')).toBeChecked()
  // The new number is looked up: the old vehicle must not stay in the order
  await choose(page, 'cabriolet-no')
  await next(page).click()
  await page.getByText('OCTAVIA').waitFor()
  expect(api.lookups.map(lookup => lookup.reg_no)).toEqual(['EH1234AB', 'CB9999AA'])
})

test('an expired vehicle is looked up again without a reload', async ({ page }) => {
  const api = await mockApi(page, refused({ vehicle_id: ['Данните са изтекли.'], client_names: ['Данните са изтекли.'] }))
  await goToStep(page, 4)
  await fillClient(page)
  await page.locator('#personal-data-consent').check()
  await sendOrder(page)
  await page.locator('#client_names-error').waitFor()
  await page.getByRole('button', { name: /^Назад/i }).click()
  await page.getByRole('button', { name: /^Назад/i }).click()
  await next(page).click()
  await page.getByText('OCTAVIA').waitFor()
  expect(api.lookups).toHaveLength(2)
  await next(page).click()
  await expect(page.locator('#client_names')).toHaveValue('Тест Тестов')
})

test('the number of keys is a whole number', async ({ page }) => {
  const api = await mockApi(page)
  await goToStep(page, 4)
  await fillClient(page)
  await page.locator('#num_keys').pressSequentially('-2')
  await expect(page.locator('#num_keys')).toHaveValue('2')
  await page.locator('#personal-data-consent').check()
  await sendOrder(page)
  await page.getByText('Заявката е приета').waitFor()
  expect(api.orders[0].num_keys).toBe('2')
})

test('an open dropdown stays open when the phone keyboard closes, next to its field', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 500 })
  await mockApi(page)
  await goToStep(page, 1)
  await page.locator('#priceSelect').click()
  await page.setViewportSize({ width: 375, height: 800 })
  await expect(page.getByRole('listbox')).toBeVisible()
  await expect.poll(async () => {
    const [field, list] = [await page.locator('#priceSelect').boundingBox(), await page.getByRole('listbox').boundingBox()]
    return Math.min(Math.abs(list.y - field.y - field.height), Math.abs(field.y - list.y - list.height))
  }).toBeLessThanOrEqual(4)
})

test('the keyboard works in a dropdown opened with the mouse', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 1)
  await page.locator('#priceSelect').click()
  await expect(page.locator('#priceSelect')).toBeFocused() // Safari does not focus a clicked button
  await page.keyboard.press('Escape')
  await expect(page.getByRole('listbox')).toHaveCount(0)
})

test('a closed window gives the focus back', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 1)
  await pickAmount(page)
  const eye = page.getByRole('button', { name: /Виж подробности/ }).first()
  await eye.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('dialog').waitFor()
  await page.keyboard.press('Escape')
  await expect(eye).toBeFocused()
})

test('page 1 offers a retry when the API does not answer', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Playwright\'s WebKit has no timeout for a request that a test holds')
  await mockApi(page)
  await page.route('**/api/kaskoto', () => {}) // never answered
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Опитай отново' })).toBeVisible({ timeout: 18000 })
})
