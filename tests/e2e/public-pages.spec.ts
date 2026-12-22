import { expect, test } from '@playwright/test'

const routes = [
  { path: '/kurse', heading: 'Finde den passenden Deutschkurs für dich.' },
  { path: '/kurse/deutsch-a1-anfaengerkurs', heading: 'Deutsch A1 – Anfängerkurs' },
  { path: '/kurse/deutsch-a2-aufbaukurs', heading: 'Deutsch A2 – Aufbaukurs' },
  { path: '/kurse/deutsch-grammatik', heading: 'Deutsch Grammatik' },
  { path: '/kurse/einzelunterricht-fuer-frauen', heading: 'Einzelunterricht für Frauen' },
  { path: '/ueber-mich', heading: 'Über mich – Deine Sprachtrainerin Anita' },
  { path: '/faq', heading: 'Häufige Fragen' },
  { path: '/kontakt', heading: 'Lass uns gemeinsam Deutsch lernen.' },
  { path: '/impressum', heading: 'Impressum' },
  { path: '/datenschutz', heading: 'Datenschutzerklärung' },
]

test('public pages serve headings and SEO metadata in SSR HTML', async ({ request }) => {
  for (const { path, heading } of routes) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path).toBe(200)
    const html = await response.text()
    const renderedHeading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]
    expect(renderedHeading?.replace(/<!--.*?-->/g, '').trim(), path).toBe(heading)
    expect(html.match(/<title>([^<]+)<\/title>/)?.[1], path).toContain('Deutsch mit Anita')
    expect(html.match(/<meta name="description" content="([^"]+)"/)?.[1], path).toBeTruthy()
  }

  const missing = await request.get('/kurse/nicht-verfuegbar')
  expect(missing.status()).toBe(404)
  expect(await missing.text()).toContain('Dieser Kurs ist nicht verfügbar')
})

for (const width of [1440, 768, 320]) {
  test(`public routes fit and hydrate at ${width}px`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error' || /hydration mismatch/i.test(message.text())) errors.push(message.text())
    })

    await page.setViewportSize({ width, height: 900 })
    for (const { path, heading } of routes) {
      await page.goto(path)
      const title = page.getByRole('heading', { level: 1, name: heading, exact: true })
      await expect(title).toBeVisible()
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width)
      expect(await title.evaluate(el => el.scrollWidth <= el.clientWidth + 1), path).toBe(true)
    }
    expect(errors).toEqual([])
  })
}

test('filters the catalog and keeps public navigation in Nuxt', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    document.documentElement.dataset.navigationTest = 'nuxt'
  })
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Kurse' }).click()
  await expect(page).toHaveURL(/\/kurse$/)
  await expect(page.getByRole('link', { name: /Deutsch A1.*Details ansehen/ })).toBeVisible()
  await page.getByRole('tab', { name: /^A1/ }).click()
  await expect(page.getByRole('link', { name: /Deutsch A1.*Details ansehen/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Deutsch A2.*Details ansehen/ })).toHaveCount(0)
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: /^A2/ })).toHaveAttribute('aria-selected', 'true')
  await page.getByRole('link', { name: /Deutsch A2.*Details ansehen/ }).click()
  await expect(page).toHaveURL(/\/kurse\/deutsch-a2-aufbaukurs$/)
  await expect(page.getByRole('heading', { name: 'Wähle deine Gruppe' })).toBeVisible()
  await page.getByRole('link', { name: 'Diese Gruppe auswählen' }).click()
  await expect(page).toHaveURL(/\/anmeldung\/deutsch-a2-aufbaukurs\?gruppe=/)
  await expect(page.getByLabel('Gruppe').locator('option:checked')).toContainText('Gruppe 1')
  await expect(page.locator('html')).toHaveAttribute('data-navigation-test', 'nuxt')
})

test('mobile navigation opens the requested page and FAQ exposes the original answers', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 })
  await page.goto('/ueber-mich')
  await page.getByRole('button', { name: 'Menü öffnen' }).click()
  const menu = page.getByRole('navigation', { name: 'Mobile Navigation' })
  await menu.getByRole('link', { name: 'FAQ' }).click()
  await expect(menu).toBeHidden()
  await expect(page).toHaveURL(/\/faq$/)
  const payment = page.getByRole('button', { name: 'Wie kann ich den Kurs bezahlen?' })
  await payment.click()
  await expect(payment).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByText(/Die Bezahlung ist per Überweisung möglich/)).toBeVisible()
})

test('contact validates input, preserves an unsuccessful draft and retries the same submission', async ({ page, baseURL }) => {
  test.skip(baseURL !== 'http://127.0.0.1:55330', 'Writes require the isolated stack')
  const writes: string[] = []
  const submissions: string[] = []
  await page.route('**/api/v1/contact', async (route) => {
    submissions.push(route.request().postDataJSON().submissionKey)
    if (submissions.length === 1) await route.fulfill({ status: 503, json: { statusMessage: 'Unavailable' } })
    else await route.continue()
  })
  page.on('request', (request) => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method())) writes.push(request.method())
  })
  await page.goto('/kontakt')
  const send = page.getByRole('button', { name: 'Nachricht senden' })
  await send.click()
  await expect(page.getByLabel('Name')).toBeFocused()
  await expect(page.getByText('Bitte gib deinen Namen ein.')).toBeVisible()
  await expect(page.getByText('Bitte gib eine gültige E-Mail-Adresse ein.')).toBeVisible()
  await expect(page.getByText('Bitte schreib eine Nachricht.')).toBeVisible()

  await page.getByLabel('Name').fill('Anita Beispiel')
  await page.getByLabel('E-Mail', { exact: true }).fill('anita@example.org')
  await page.getByLabel('Nachricht').fill('Ich habe eine Frage zum Kurs.')
  await send.click()
  const status = page.locator('form').getByRole('alert')
  await expect(status).toContainText('Deine Nachricht konnte nicht gesendet werden.')
  await expect(status.getByRole('link')).toHaveAttribute('href', /^mailto:/)
  await expect(page.getByLabel('Nachricht')).toHaveValue('Ich habe eine Frage zum Kurs.')
  expect(writes).toEqual(['POST'])
  await send.click()
  await expect(page.getByRole('heading', { name: 'Danke für deine Nachricht!' })).toBeVisible()
  expect(submissions).toHaveLength(2)
  expect(submissions[0]).toBe(submissions[1])
})
