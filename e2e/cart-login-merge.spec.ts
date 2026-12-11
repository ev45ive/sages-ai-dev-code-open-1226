import { expect, test, type Page } from '@playwright/test'

// Test account from the workshop seed (see CLAUDE.md). Override with env vars if the seed changes.
const EMAIL = process.env.E2E_EMAIL ?? 'test@shopeasy.pl'
const PASSWORD = process.env.E2E_PASSWORD ?? 'Test1234!'

// Guest cart storage key (store/cart.ts).
const GUEST_CART_KEY = 'shopeasy-guest-cart'

const TSHIRT = { slug: 'tshirt-basictee', id: 'product-tshirt-basictee' }
const CANDLE = { slug: 'swieca-zenlight-lawendowa', id: 'product-swieca-zenlight-lawendowa' }

type Product = typeof TSHIRT

async function login(page: Page) {
  await page.goto('/login')
  await page.getByRole('textbox', { name: 'E-mail' }).fill(EMAIL)
  await page.getByRole('textbox', { name: 'Hasło' }).fill(PASSWORD)
  await Promise.all([
    page.waitForResponse(
      (r) => r.url().endsWith('/api/auth/login') && r.request().method() === 'POST'
    ),
    page.getByRole('button', { name: 'Zaloguj się' }).click(),
  ])
  await expect(page).not.toHaveURL(/\/login/)
}

// Logout redirects to /login, so wait for the API response instead of a header link.
async function logout(page: Page) {
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/auth/logout')),
    page.getByRole('button', { name: 'Wyloguj' }).click(),
  ])
}

// Server-side cart of the logged-in user, as { productId: quantity }.
async function accountCart(page: Page): Promise<Record<string, number>> {
  const res = await page.request.get('/api/cart')
  const items: { productId: string; quantity: number }[] = await res.json()
  return Object.fromEntries(items.map((i) => [i.productId, i.quantity]))
}

async function accountQuantity(page: Page, productId: string) {
  return (await accountCart(page))[productId] ?? 0
}

// Guest cart from localStorage (zustand persist), 0 when the product is absent.
async function guestQuantity(page: Page, productId: string) {
  return page.evaluate(
    ([key, id]) => {
      const raw = localStorage.getItem(key)
      const items: { productId: string; quantity: number }[] = raw
        ? JSON.parse(raw).state.items
        : []
      return items.find((i) => i.productId === id)?.quantity ?? 0
    },
    [GUEST_CART_KEY, productId] as const
  )
}

// Clicks "Dodaj do koszyka" on the product page `times` times and waits for each click to register.
async function addToCart(page: Page, product: Product, times: number, mode: 'guest' | 'account') {
  await page.goto(`/products/${product.slug}`)
  const button = page.getByRole('button', { name: 'Dodaj do koszyka' })
  for (let i = 1; i <= times; i++) {
    await button.click()
    await expect
      .poll(() =>
        mode === 'guest' ? guestQuantity(page, product.id) : accountQuantity(page, product.id)
      )
      .toBe(i)
  }
}

// Removes every item from the logged-in user's cart, so each test starts from an empty account cart.
// The cart list loads asynchronously, so the remove buttons may appear late. The loop therefore
// polls the server-side cart (the source of truth) and clicks "Usuń" while items remain.
async function clearAccountCart(page: Page) {
  await page.goto('/cart')
  const remove = page.getByRole('button', { name: 'Usuń produkt' })
  await expect
    .poll(
      async () => {
        if ((await remove.count()) > 0) await remove.first().click()
        return Object.keys(await accountCart(page)).length
      },
      { timeout: 20_000 }
    )
    .toBe(0)
}

test.describe('koszyk po zalogowaniu', () => {
  test('gość: po zalogowaniu ilości z koszyka gościa trafiają na konto bez zmian', async ({
    page,
  }) => {
    await login(page)
    await clearAccountCart(page)
    await logout(page)

    await addToCart(page, TSHIRT, 2, 'guest')
    await addToCart(page, CANDLE, 2, 'guest')

    await login(page)

    await expect.poll(() => accountCart(page)).toEqual({ [TSHIRT.id]: 2, [CANDLE.id]: 2 })
    await page.goto('/cart')
    await expect(page.getByRole('heading', { name: 'Koszyk (4 szt.)' })).toBeVisible()
    // The guest cart is cleared after a successful merge.
    expect(await guestQuantity(page, TSHIRT.id)).toBe(0)
  })

  // Documents the CURRENT merge rule: quantity = max(account, guest), not the sum.
  // Source: lib/constants/cart.ts getMergedQuantity. If the business expects a sum (1 + 2 = 3),
  // this test is supposed to fail; see O-1 in docs/testy-manualne/2026-12-11-koszyk-po-zalogowaniu.md.
  test('konto ma już ten produkt: po scaleniu obowiązuje maksimum, nie suma (obecne zachowanie, O-1)', async ({
    page,
  }) => {
    await login(page)
    await clearAccountCart(page)
    await addToCart(page, TSHIRT, 1, 'account')
    await logout(page)

    await addToCart(page, TSHIRT, 2, 'guest')

    await login(page)

    await expect.poll(() => accountCart(page)).toEqual({ [TSHIRT.id]: 2 })
  })
})
