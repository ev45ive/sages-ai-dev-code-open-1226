import { expect, test } from './fixtures'
import { guestQuantity } from './pages/guest-cart'

const TSHIRT = {
  slug: 'tshirt-basictee',
  id: 'product-tshirt-basictee',
  name: 'T-shirt bawełniany BasicTee',
}
const CANDLE = {
  slug: 'swieca-zenlight-lawendowa',
  id: 'product-swieca-zenlight-lawendowa',
  name: 'Świeca sojowa ZenLight Lawendowa',
}

test.describe('koszyk po zalogowaniu', () => {
  test('gość: ilości z koszyka gościa trafiają na konto bez zmian', async ({
    page,
    testUser,
    loginPage,
    productPage,
    cartPage,
  }) => {
    await test.step('gość dodaje dwa produkty po 2 szt.', async () => {
      await productPage.open(TSHIRT.slug)
      await productPage.addToCart(2)
      await productPage.open(CANDLE.slug)
      await productPage.addToCart(2)
    })

    await test.step('logowanie i otwarcie koszyka', async () => {
      await loginPage.login(testUser.email, testUser.password)
      // The merge runs in useCart, which is mounted on the cart page, not after the redirect to "/".
      await cartPage.open()
    })

    await test.step('koszyk konta zawiera te same ilości', async () => {
      await cartPage.expectItemCount(4)
      await cartPage.expectLineQuantity(TSHIRT.name, 2)
      await cartPage.expectLineQuantity(CANDLE.name, 2)
      await cartPage.expectServerCart({ [TSHIRT.id]: 2, [CANDLE.id]: 2 })
    })

    await test.step('koszyk gościa został wyczyszczony', async () => {
      await expect.poll(() => guestQuantity(page, TSHIRT.id)).toBe(0)
    })
  })

  // Documents the CURRENT merge rule: quantity = max(account, guest), not the sum.
  // Source: lib/constants/cart.ts getMergedQuantity. If the business expects a sum (1 + 2 = 3),
  // this test is supposed to fail; see O-1 in docs/testy-manualne/2026-12-11-koszyk-po-zalogowaniu.md.
  test('konto ma już ten produkt: po scaleniu obowiązuje maksimum, nie suma (obecne zachowanie, O-1)', async ({
    testUser,
    loginPage,
    productPage,
    cartPage,
    shopHeader,
  }) => {
    await test.step('konto dostaje jedną sztukę produktu', async () => {
      await loginPage.login(testUser.email, testUser.password)
      await productPage.open(TSHIRT.slug)
      await productPage.addToCart(1)
      await shopHeader.logout()
    })

    await test.step('gość dodaje ten sam produkt po 2 szt.', async () => {
      await productPage.open(TSHIRT.slug)
      await productPage.addToCart(2)
    })

    await test.step('po zalogowaniu ilość to maksimum (2), nie suma (3)', async () => {
      await loginPage.login(testUser.email, testUser.password)
      await cartPage.open()
      await cartPage.expectServerCart({ [TSHIRT.id]: 2 })
    })
  })
})
