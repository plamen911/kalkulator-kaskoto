import { expect, test } from '@playwright/test'
import { goToStep, mockApi, next, offers, pickAmount } from './mock-api.js'

// The dropdowns look and work like „Обект и допълнения“ on https://daike.eu/imushtestvo/ (MUI Select).
// The numbers below are measured there.
const css = (locator, ...names) => locator.evaluate((element, names) => {
  const style = getComputedStyle(element)
  return names.map(name => style[name])
}, names)

const manyAmounts = {
  ...offers,
  amounts: Array.from({ length: 40 }, (_, index) => ({
    ...offers.amounts[0], insurance_id: index + 1, insurance_amount: `${1000 + index * 100}.00`,
  })),
}

for (const [step, id] of [[1, 'priceSelect'], [2, 'usage_id']]) {
  for (const width of [320, 375, 1200]) {
    test(`#${id} looks like the home insurance dropdown at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await mockApi(page)
      await goToStep(page, step)
      const field = page.locator('#' + id)
      const list = page.getByRole('listbox')
      await expect(list).toBeHidden()
      expect((await field.boundingBox()).height).toBe(47)
      expect(await css(field, 'fontSize', 'fontWeight', 'borderRadius', 'color', 'paddingLeft'))
        .toEqual(['16px', '400', '6px', 'rgba(0, 0, 0, 0.87)', '12px'])

      await field.click()
      await expect(list).toBeVisible()
      await page.waitForTimeout(400)
      const [closed, open] = [await field.boundingBox(), await list.boundingBox()]
      expect(Math.abs(open.x - closed.x)).toBeLessThanOrEqual(1)
      expect(Math.abs(open.width - closed.width)).toBeLessThanOrEqual(1)
      expect(Math.abs(open.y - closed.y - closed.height)).toBeLessThanOrEqual(1)
      const option = page.getByRole('option').first()
      expect(await css(option, 'fontSize', 'fontWeight', 'padding')).toEqual(['16px', '600', '12px 16px'])
      expect((await option.boundingBox()).height).toBeCloseTo(width < 600 ? 48 : 46.4, 0)

      await option.click()
      await expect(list).toBeHidden()
      expect(await css(field.locator('span'), 'color', 'fontWeight')).toEqual(['rgb(139, 33, 49)', '700'])
      await field.click()
      expect(await css(page.getByRole('option', { selected: true }), 'color', 'backgroundColor', 'fontWeight'))
        .toEqual(['rgb(139, 33, 49)', 'rgb(248, 237, 240)', '700'])
    })
  }
}

test('a long list stays on the screen and opens at the chosen option', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 600 })
  await mockApi(page, { initial: manyAmounts })
  await goToStep(page, 1)
  await page.locator('#priceSelect').click()
  await page.getByRole('option').nth(35).click()
  await page.locator('#priceSelect').click()
  await page.waitForTimeout(400)
  const list = await page.getByRole('listbox').boundingBox()
  expect(list.height).toBeLessThanOrEqual(440)
  expect(list.y).toBeGreaterThanOrEqual(16)
  expect(list.y + list.height).toBeLessThanOrEqual(584)
  await expect(page.getByRole('option', { selected: true })).toBeInViewport({ ratio: 1 })
})

test('the dropdown works with the keyboard', async ({ page }) => {
  await mockApi(page, { initial: manyAmounts })
  await goToStep(page, 1)
  const field = page.locator('#priceSelect')
  const option = page.getByRole('option')
  await field.focus()
  await page.keyboard.press('ArrowDown')
  await expect(option.first()).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(option.last()).toBeFocused()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('listbox')).toBeHidden()
  await expect(field).toBeFocused()
  await expect(field).toHaveText(/1\s?100,00/)

  await page.keyboard.press('Enter')
  await expect(option.nth(1)).toBeFocused()
  await page.keyboard.type('49')
  await expect(option.last()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('listbox')).toBeHidden()
  await expect(field).toBeFocused()
  await expect(field).toHaveText(/1\s?100,00/)
})

test('a click outside closes the dropdown and changes nothing', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 1)
  await pickAmount(page)
  await page.locator('#priceSelect').click()
  await page.mouse.click(5, 5)
  await expect(page.getByRole('listbox')).toBeHidden()
  await expect(page.locator('#priceSelect')).toHaveText(/3\s?579,04/)
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('')
})

test('a missing choice is marked and has its label', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 2)
  await page.locator('#reg_no').fill('EH1234AB')
  await page.locator('#reg_cert_no').fill('123456789')
  await next(page).click()
  const field = page.getByRole('combobox', { name: /Предназначение/ })
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await expect(field).toBeFocused()
  await expect(field).toHaveAccessibleDescription('Моля, изберете предназначение на автомобила.')
})

test('the text fields are as high as the dropdown', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 2)
  const height = async id => (await page.locator('#' + id).boundingBox()).height
  for (const id of ['reg_no', 'reg_cert_no', 'usage_id']) expect(await height(id)).toBe(47)
  await next(page).click()
  await expect(page.locator('#reg_no')).toHaveAttribute('aria-invalid', 'true')
  expect(await height('reg_no')).toBe(47)
  await goToStep(page, 4)
  for (const id of ['client_names', 'id_number', 'address', 'phone', 'email']) expect(await height(id)).toBe(47)
})
