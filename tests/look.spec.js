import { expect, test } from '@playwright/test'
import { goToStep, mockApi, next, offer, offers, pickAmount } from './mock-api'

const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)

for (const width of [375, 768, 1200]) {
  for (const step of [1, 2, 3, 4, 5]) {
    test(`page ${step} at ${width}px has the header, the steps only at the end, and fits the screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await mockApi(page)
      await goToStep(page, step)
      await expect(page.locator('.brand-header img')).toBeVisible()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Каското\s*без завишение/i)
      await expect(page.getByText('ЗАСТРАХОВКА КАСКОТО')).toHaveCount(0)
      await expect(page.getByText('Стъпка 5 от 5')).toHaveCount(step === 5 ? 1 : 0)
      await expect(page.getByRole('list', { name: 'Стъпки на заявката' })).toHaveCount(step === 5 ? 1 : 0)
      expect(await sideways(page)).toBeLessThanOrEqual(0)
    })
  }
}

test('the styles are loaded', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 2)
  await expect(page.locator('.bg-primary').first()).toHaveCSS('background-color', 'rgb(139, 33, 49)')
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

for (const width of [320, 375, 768, 1200]) {
  test(`page 1 compares the offers and each has its own button at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await mockApi(page)
    await goToStep(page, 1)
    await pickAmount(page)
    await expect(page.getByRole('table')).toHaveCount(width >= 768 ? 1 : 0)
    await expect(page.getByRole('button', { name: /^Избери/ })).toHaveCount(2)
    if (width >= 768) {
      const [table, field] = await Promise.all([page.getByRole('table'), page.locator('#priceSelect')].map(item => item.boundingBox()))
      expect(table.x + table.width).toBeLessThanOrEqual(field.x + field.width + 1)
    }
    await expect(page.getByText(/234,16/).filter({ visible: true })).toHaveCount(1)
    expect(await sideways(page)).toBeLessThanOrEqual(0)
    await offer(page, 'По Експертна оценка').click()
    await expect(page.locator('#reg_no')).toBeVisible()
  })
}

// Measured from „Отстояние от воден басейн“ on https://daike.eu/imushtestvo/
for (const width of [320, 375, 1200]) {
  test(`the vehicle questions have the buttons of the home insurance calculator at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await mockApi(page)
    await goToStep(page, 2)
    const field = await page.locator('#reg_no').boundingBox()
    for (const name of ['Десен волан?', 'Кабриолет?', 'Такси/учебен?']) {
      const group = page.getByRole('group', { name })
      const [yes, no] = [group.getByText('Да', { exact: true }), group.getByText('Не', { exact: true })]
      const [left, right] = [await yes.boundingBox(), await no.boundingBox()]
      expect([left.height, right.height]).toEqual([44, 44])
      expect(left.x).toBeCloseTo(field.x, 0)
      expect(right.x + right.width).toBeCloseTo(field.x + field.width, 0)
      expect(right.x - left.x - left.width).toBeCloseTo(8, 0)
      await expect(no).toHaveCSS('background-color', 'rgb(255, 255, 255)')
      await expect(no).toHaveCSS('color', 'rgb(139, 33, 49)')
      await expect(yes).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
      await expect(yes).toHaveCSS('border', '1px solid rgba(255, 255, 255, 0.5)')
      await expect(yes).toHaveCSS('border-radius', '6px')
      await yes.click()
      await expect(group.getByRole('radio', { name: 'Да' })).toBeChecked()
      await expect(yes).toHaveCSS('background-color', 'rgb(255, 255, 255)')
      await expect(no).toHaveCSS('color', 'rgb(255, 255, 255)')
    }
  })
}

test('the chassis number stays on one line on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 })
  await mockApi(page)
  await goToStep(page, 3)
  const lines = await page.getByText('TMBAB000000000001').evaluate(element => {
    const range = document.createRange()
    range.selectNodeContents(element)
    return range.getClientRects().length
  })
  expect(lines).toBe(1)
})

test('page 4 has two columns of fields on a computer and one on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 })
  await mockApi(page)
  await goToStep(page, 4)
  const tops = async () => Promise.all(['#client_names', '#phone'].map(async id => (await page.locator(id).boundingBox()).y))
  let [names, phone] = await tops()
  expect(phone).toBe(names)
  await page.setViewportSize({ width: 375, height: 900 })
  ;[names, phone] = await tops()
  expect(phone).toBeGreaterThan(names)
})

test('a new page gets the focus and says which step it is', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 2)
  await expect(page.getByRole('group', { name: 'Стъпка 2 от 5: Данни за МПС' })).toBeFocused()
  await page.getByRole('button', { name: /^Назад/ }).click()
  await expect(page.getByRole('group', { name: 'Стъпка 1 от 5: Оферта' })).toBeFocused()
  await expect(next(page)).toHaveCount(0)
})

// The calculator is shown at daike.eu/kaskoto/ too, where / is another site.
test('the app on the phone opens the calculator\'s own folder', async ({ request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json()
  expect(manifest.start_url).toBe('./')
  expect(manifest.scope).toBe('./')
  expect(manifest.id).toBeUndefined()
  for (const icon of manifest.icons) expect(icon.src).not.toMatch(/^\//)
})

test('Google and Facebook get the main address', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain('<link rel="canonical" href="https://daike.eu/kaskoto/" />')
  expect(html).toContain('<meta property="og:url" content="https://daike.eu/kaskoto/" />')
  for (const name of ['property="og:image"', 'name="twitter:image"']) {
    expect(html).toContain(`<meta ${name} content="https://daike.eu/kaskoto/og-casco.jpg" />`)
  }
})

// Лев Инс sends kilowatts, not horsepower.
test('page 3 shows the engine power in kilowatts', async ({ page }) => {
  await mockApi(page)
  await goToStep(page, 3)
  await expect(page.getByText('Мощност (kW)')).toBeVisible()
})
