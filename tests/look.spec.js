import { expect, test } from '@playwright/test'
import { goToStep, mockApi, offers, pickAmount } from './mock-api'

const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)

for (const width of [375, 768, 1200]) {
  for (const step of [1, 2, 3, 4, 5]) {
    test(`page ${step} at ${width}px has the header and the heading, and fits the screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await mockApi(page)
      await goToStep(page, step)
      await expect(page.locator('.brand-header img')).toBeVisible()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Каското\s*без завишение/i)
      await expect(page.getByRole('heading', { level: 2 })).toHaveText('ЗАСТРАХОВКА КАСКОТО')
      await expect(page.getByText(`Стъпка ${step} от 5`)).toBeVisible()
      expect(await sideways(page)).toBeLessThanOrEqual(0)
    })
  }
}

test('the styles are loaded', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 2)
  await expect(page.locator('.bg-primary').first()).toHaveCSS('background-color', 'rgb(139, 33, 49)')
  await expect(page.locator('.bg-gray-50').first()).toHaveCSS('background-color', 'rgb(249, 250, 251)')
})

test('page 1 shows the header and a retry button when the API is down', async ({ page }) => {
  await mockApi(page, { offersFail: true })
  await page.goto('/')
  await expect(page.locator('.brand-header')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Опитай отново' })).toBeVisible()
})

test('the explanation of an offer opens in a window', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 1)
  await pickAmount(page)
  await page.getByRole('button', { name: 'Виж подробности за „По експертна оценка“' }).click()
  await expect(page.getByRole('dialog').getByText(/Застрахователната компания оценява щетите/)).toBeVisible()
})

for (const step of [1, 4, 5]) {
  test(`long texts wrap on a phone, page ${step}`, async ({ page }) => {
    const long = 'a'.repeat(80)
    await page.setViewportSize({ width: 375, height: 900 })
    await mockApi(page, { initial: {
      ...offers,
      our_office_email: `${long}@example.com`,
      documents: [{ text: long, href: 'https://example.com/long.pdf' }],
    } })
    await goToStep(page, step)
    if (step === 1) {
      await pickAmount(page)
      await page.getByText(long).waitFor()
    }
    expect(await sideways(page)).toBeLessThanOrEqual(0)
  })
}

test('the documents on page 4 have a heading', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 4)
  await expect(page.getByRole('region', { name: 'Документи' }).getByRole('heading', { name: 'Документи', exact: true })).toBeVisible()
})

// The end of page 4 and the confirmation follow the client's own design (his ZIP), not home insurance.
test('the end of page 4 follows the client\'s design', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 4)
  await expect(page.getByRole('heading', { name: 'Преглед и потвърждение' })).toBeVisible()
  const row = page.getByRole('button', { name: 'Електронен договор за възлагане' })
  await expect(row.locator('svg')).toHaveCount(2) // the file and the arrow
  await expect(page.getByRole('button', { name: 'Назад', exact: true }).locator('svg')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Изпрати заявка за полица' }).locator('svg')).toHaveCount(0)
})

test('the confirmation follows the client\'s design', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 })
  await mockApi(page)
  await goToStep(page, 5)
  const box = locator => locator.boundingBox()
  const card = await box(page.getByRole('region', { name: 'Заявката е приета' }))
  const done = await box(page.getByRole('button', { name: 'Готово' }))
  expect(done.width).toBeGreaterThan(card.width * 0.85)
  const email = await box(page.locator('a[href^="mailto:"]'))
  const phone = await box(page.locator('a[href^="tel:"]').first())
  expect(phone.y).toBeGreaterThanOrEqual(email.y + email.height)
})

for (const width of [320, 360, 1200]) {
  test(`the eye is right after the name of the offer at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await mockApi(page)
    await goToStep(page, 1)
    await pickAmount(page)
    const card = page.getByRole('button', { name: /^С право на доверен сервиз.*234,16/i })
    const eye = page.getByRole('button', { name: /Виж подробности за „С право на доверен сервиз“/i })
    const [cardBox, iconBox, listBox] = await Promise.all(
      [card, eye.locator('svg'), card.locator('xpath=../..')].map(locator => locator.boundingBox()))
    expect(listBox.width - cardBox.width).toBeLessThanOrEqual(2) // the border
    const word = await page.getByText('сервиз', { exact: true }).evaluate(element => {
      const range = document.createRange()
      range.selectNodeContents(element.firstChild)
      return range.getBoundingClientRect().toJSON()
    })
    expect(iconBox.x - word.right).toBeGreaterThanOrEqual(4)
    expect(iconBox.x - word.right).toBeLessThanOrEqual(14)
    expect(Math.abs(iconBox.y + iconBox.height / 2 - (word.top + word.bottom) / 2)).toBeLessThanOrEqual(3)
    // The eye opens the explanation and does not choose the offer; the rest of the card chooses it
    await eye.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByText('Стъпка 1 от 5')).toBeVisible()
    await page.keyboard.press('Escape')
    await card.click({ position: { x: cardBox.width - 20, y: cardBox.height / 2 } })
    await expect(page.getByText('Стъпка 2 от 5')).toBeVisible()
  })
}
