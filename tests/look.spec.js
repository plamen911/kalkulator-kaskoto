import { expect, test } from '@playwright/test'
import { goToStep, mockApi, offers } from './mock-api'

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
      // The first page has no steps, on purpose
      await expect(page.getByText(/^Стъпка \d от 5$/)).toHaveCount(step === 1 ? 0 : 1)
      if (step > 1) await expect(page.getByText(`Стъпка ${step} от 5`)).toBeVisible()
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
  await page.locator('#priceSelect').selectOption('3579.04')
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
      await page.locator('#priceSelect').selectOption('3579.04')
      await page.getByText(long).waitFor()
    }
    expect(await sideways(page)).toBeLessThanOrEqual(0)
  })
}
