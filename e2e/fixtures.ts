import { randomUUID } from 'node:crypto'
import { test as base } from '@playwright/test'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { CartPage } from './pages/cart-page'
import { CatalogPage } from './pages/catalog-page'
import { FavoritesPage } from './pages/favorites-page'
import { LoginPage } from './pages/login-page'
import { ProductPage } from './pages/product-page'
import { ShopHeader } from './pages/shop-header'

// Prefix of every e2e user. Cleanup only touches accounts with this prefix.
const EMAIL_PREFIX = 'e2e-'
const PASSWORD = 'Test1234!'

export type TestUser = {
  id: string
  email: string
  password: string
}

// Refuse to run against anything but the workshop database. The same checks as in prisma/seed.ts.
function assertWorkshopDb() {
  if (process.env.WORKSHOP_MODE !== 'true') {
    throw new Error('E2E: WORKSHOP_MODE musi być "true" (patrz .env.example).')
  }
  const url = process.env.DATABASE_URL ?? ''
  if (!url.includes('workshop.db') && !url.includes('.workshop/integration.db')) {
    throw new Error('E2E: DATABASE_URL nie wskazuje na bazę warsztatową.')
  }
}

async function createUser(): Promise<TestUser> {
  const email = `${EMAIL_PREFIX}${randomUUID()}@shopeasy.test`
  const user = await db.user.create({
    data: {
      email,
      name: 'E2E',
      passwordHash: await bcrypt.hash(PASSWORD, 12),
      // Skip the email verification step (REG-03). Registration itself is not under test here.
      emailVerified: true,
    },
  })
  return { id: user.id, email, password: PASSWORD }
}

// Orders reference addresses without cascade, so they go first. The rest cascades from User.
async function deleteUser(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { email: true } })
  if (!user || !user.email.startsWith(EMAIL_PREFIX)) return

  await db.order.deleteMany({ where: { userId } })
  await db.user.delete({ where: { id: userId } })
}

type Fixtures = {
  testUser: TestUser
  otherUser: TestUser
  loginPage: LoginPage
  productPage: ProductPage
  cartPage: CartPage
  catalogPage: CatalogPage
  favoritesPage: FavoritesPage
  shopHeader: ShopHeader
}

export const test = base.extend<Fixtures>({
  // A fresh user with an empty cart for every test. Removed after the test, even when it fails.
  // The parameter is named `provide` (not `use`) so the React hooks lint rule ignores it.
  testUser: async ({}, provide) => {
    assertWorkshopDb()
    const user = await createUser()
    try {
      await provide(user)
    } finally {
      await deleteUser(user.id)
    }
  },

  // A second, independent user for tests that check data isolation between accounts.
  otherUser: async ({}, provide) => {
    assertWorkshopDb()
    const user = await createUser()
    try {
      await provide(user)
    } finally {
      await deleteUser(user.id)
    }
  },

  // Page objects, one per page. Tests take them as fixtures instead of building them.
  loginPage: async ({ page }, provide) => provide(new LoginPage(page)),
  productPage: async ({ page }, provide) => provide(new ProductPage(page)),
  cartPage: async ({ page }, provide) => provide(new CartPage(page)),
  catalogPage: async ({ page }, provide) => provide(new CatalogPage(page)),
  favoritesPage: async ({ page }, provide) => provide(new FavoritesPage(page)),
  shopHeader: async ({ page }, provide) => provide(new ShopHeader(page)),
})

export { expect } from '@playwright/test'
