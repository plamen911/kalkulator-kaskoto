import { expect, test } from '@playwright/test'
import { goToStep, mockApi, next, offers } from './mock-api'

const manyAmounts = { ...offers, amounts: Array.from({ length: 19 }, (_, i) => ({
  ...offers.amounts[0], insurance_id: i + 1, insurance_amount: `${3000 + i * 500}.00`,
})) }

test('a dropdown works with the keyboard alone', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 1)
  const select = page.getByRole('combobox', { name: /За лек автомобил/ })
  await select.focus()
  await page.keyboard.press('ArrowDown')
  await expect(select).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(select).toHaveText(/4.090,34/)
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(select).toBeFocused()
})

test('typing jumps to an amount', async ({ page }) => {
  await mockApi(page, { initial: manyAmounts })
  await goToStep(page, 1)
  await page.locator('#priceSelect').focus()
  await page.keyboard.type('75')
  await page.keyboard.press('Enter')
  await expect(page.locator('#priceSelect')).toHaveText(/7.500,00/)
})

test('Escape and a click outside close the list and change nothing', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 1)
  const select = page.locator('#priceSelect')
  await select.click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await select.click()
  await page.mouse.click(5, 5)
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(select).toHaveText('Изберете стойност')
})

test('a long list stays on a small phone and its last amount can be chosen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await mockApi(page, { initial: manyAmounts })
  await goToStep(page, 1)
  await page.locator('#priceSelect').click()
  const box = await page.getByRole('listbox').boundingBox()
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.y + box.height).toBeLessThanOrEqual(568)
  expect(box.x + box.width).toBeLessThanOrEqual(320)
  await page.getByRole('option', { name: /12.000,00/ }).click()
  await expect(page.locator('#priceSelect')).toHaveText(/12.000,00/)
})

test('the chosen option is marked, and an error is tied to its dropdown', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 2)
  await next(page).click()
  const usage = page.getByRole('combobox', { name: /Предназначение/ })
  await expect(usage).toHaveAttribute('aria-invalid', 'true')
  await expect(usage).toHaveAttribute('aria-describedby', 'usage_id-error')
  await usage.click()
  await page.getByRole('option', { name: 'Лични нужди' }).click()
  await usage.click()
  await expect(page.getByRole('option', { name: 'Лични нужди' })).toHaveAttribute('aria-selected', 'true')
})

test('the page stays still while a list is open, and scrolls again after', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 500 })
  await mockApi(page)
  await goToStep(page, 1)
  const scrollY = () => page.evaluate(() => window.scrollY)
  await page.locator('#priceSelect').click()
  const before = await scrollY()
  // The page can move by itself, when the card's hover effect ends: that must not close the list
  await page.evaluate(() => window.scrollBy(0, -3))
  await page.mouse.move(180, 20)
  await page.mouse.wheel(0, 200)
  await page.waitForTimeout(200)
  await expect(page.getByRole('listbox')).toHaveCount(1)
  expect(Math.abs(await scrollY() - before)).toBeLessThanOrEqual(3)
  await page.keyboard.press('Escape')
  await expect.poll(async () => {
    await page.mouse.wheel(0, 200)
    return scrollY()
  }).toBeGreaterThan(before)
})
