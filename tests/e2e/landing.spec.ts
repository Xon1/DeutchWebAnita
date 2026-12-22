import { expect, test } from '@playwright/test'

test('serves the landing page with SSR and the Nitro health endpoint', async ({ request }) => {
  const response = await request.get('/')
  expect(response.status()).toBe(200)
  expect(response.url()).toMatch(/\/$/)
  const html = await response.text()
  expect(html).toMatch(/<html\b[^>]*\blang="de"/)
  expect(html).toContain('deutsche Sprache')
  expect(html).toContain('Bereit, dein Deutsch zu verbessern?')
  expect(html).toContain('Lehrerinnen-Login')

  const health = await request.get('/api/v1/health')
  expect(health.ok()).toBeTruthy()
  expect(health.headers()['cache-control']).toBe('no-store')
  expect(await health.json()).toEqual({ status: 'ok' })
})

for (const width of [1440, 1024, 768, 390, 320]) {
  test(`renders and hydrates the landing page at ${width}px`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error' || /hydrat/i.test(message.text())) errors.push(message.text())
    })

    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('main section')).toHaveCount(8)
    await expect(page.getByRole('link', { name: 'Lehrerinnen-Login' })).toHaveAttribute('href', '/admin/login')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const highlight = await page.getByText('deutsche Sprache', { exact: true }).boundingBox()
    expect(highlight).not.toBeNull()
    expect((highlight?.x ?? 0) + (highlight?.width ?? 0)).toBeLessThan(width)

    if (width < 1024) {
      const menu = page.getByRole('button', { name: 'Menü öffnen' })
      await menu.click()
      const mobileNav = page.getByRole('navigation', { name: 'Mobile Navigation' })
      await expect(mobileNav.getByRole('link', { name: 'Kurse' })).toHaveAttribute('href', '/kurse')
      await page.keyboard.press('Escape')
      await expect(mobileNav).toBeHidden()
      await expect(menu).toBeFocused()
    }
    else {
      await expect(page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Startseite' })).toHaveAttribute('aria-current', 'page')
      await expect(page.locator('.animate-float').first()).toHaveCSS('animation-name', 'float-soft')
    }

    const firstQuestion = page.getByRole('button', { name: /Muss ich schon Deutsch/ })
    const secondQuestion = page.getByRole('button', { name: /Wie lange dauert der Einzelunterricht/ })
    await expect(firstQuestion).toHaveAttribute('aria-expanded', 'true')
    await secondQuestion.click()
    await expect(firstQuestion).toHaveAttribute('aria-expanded', 'false')
    await expect(secondQuestion).toHaveAttribute('aria-expanded', 'true')
    await secondQuestion.click()
    await expect(secondQuestion).toHaveAttribute('aria-expanded', 'false')
    expect(errors).toEqual([])
  })
}
