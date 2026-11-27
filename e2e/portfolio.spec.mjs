import { expect, test } from '@playwright/test'

test('(T-01) loads the portfolio page and hero', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  await expect(page).toHaveTitle(/Chandrasekhar Petla.*MERN Stack Developer/)
  await expect(page.getByRole('heading', { level: 1, name: /Chandrasekhar Petla/ })).toBeVisible()
})

test('(T-03) fits desktop and mobile viewports and mobile navigation closes', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const fitsViewport = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    )
    expect(fitsViewport, `horizontal overflow at ${width}px`).toBe(true)
  }

  await page.setViewportSize({ width: 360, height: 900 })
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await expect(page.getByRole('button', { name: 'Close navigation' })).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL(/#about$/)
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false')
})

test('(T-04) displays projects fetched from the API', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  await expect(page.getByText('Full-stack application', { exact: true })).toBeVisible()
  await expect(page.locator('.project-card')).toHaveCount(6)
})

test('(T-11) exposes the expected external GitHub links', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.getByText('Full-stack application', { exact: true })).toBeVisible()

  const sourceLinks = page.locator('.project-source')
  await expect(sourceLinks).toHaveCount(6)
  const expectedSourceHrefs = [
    'https://github.com/petlachandrashekhar/MERN-ITDA',
    'https://github.com/petlachandrashekhar/inventory-manager',
    'https://github.com/petlachandrashekhar/ITDA',
    'https://github.com/petlachandrashekhar/companion-app-for-visually-impaired-users',
    'https://github.com/petlachandrashekhar/student-grade-portal',
    'https://github.com/petlachandrashekhar/aarogya',
  ]
  expect(await sourceLinks.evaluateAll((links) => links.map((link) => link.href))).toEqual(expectedSourceHrefs)
  expect(await sourceLinks.evaluateAll((links) => links.every((link) => link.target === '_blank'))).toBe(true)
  await expect(page.getByRole('link', { name: 'github.com/petlachandrashekhar' })).toHaveAttribute(
    'href',
    'https://github.com/petlachandrashekhar',
  )
})

test('(T-18) provides a usable admin sign-in view without horizontal overflow', async ({ page }) => {
  await page.goto('/admin', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Admin sign in' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Email address' })).toBeVisible()

  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const fitsViewport = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    )
    expect(fitsViewport, `admin horizontal overflow at ${width}px`).toBe(true)
  }
})

test('(T-19) loads the supplied portrait in the hero and About section', async ({ page }) => {
  await page.goto('/#about', { waitUntil: 'domcontentloaded' })
  const portrait = page.getByRole('img', { name: 'Portrait of Chandrasekhar Petla' })
  const heroPortrait = page.locator('.hero-portrait-image')

  await expect(portrait).toBeVisible()
  await expect(portrait).toHaveAttribute('src', /profile\.jpg/)
  await expect.poll(() => portrait.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0)
  await expect(heroPortrait).toBeVisible()
  await expect(heroPortrait).toHaveAttribute('src', /profile\.jpg/)
  await expect.poll(() => heroPortrait.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0)
})
