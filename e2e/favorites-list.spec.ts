import { expect, test } from './fixtures'
import { addFavorites, favoriteProductIds } from './favorites-data'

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
const SNEAKERS = {
  id: 'product-sneakersy-urbanrun-pro',
  name: 'Sneakersy UrbanRun Pro',
}
const POWERBANK = {
  id: 'product-powerbank-ultracharge-20000',
  name: 'Powerbank UltraCharge 20000',
}

test.describe('lista ulubionych', () => {
  test('FR-08.AC-1: zalogowany widzi swoje ulubione ze zdjęciem, nazwą i ceną, nazwa prowadzi do produktu', async ({
    page,
    testUser,
    loginPage,
    favoritesPage,
  }) => {
    await test.step('konto ma dwa ulubione produkty, trzeci nie jest ulubiony', async () => {
      await addFavorites(testUser.id, [TSHIRT.id, CANDLE.id])
      await loginPage.login(testUser.email, testUser.password)
    })

    await test.step('lista zawiera tylko te dwa produkty', async () => {
      await favoritesPage.open()
      await expect(favoritesPage.cards()).toHaveCount(2)
      await expect(favoritesPage.card(POWERBANK.name)).toHaveCount(0)
    })

    await test.step('każda karta ma zdjęcie, nazwę i cenę', async () => {
      for (const product of [TSHIRT, CANDLE]) {
        const card = favoritesPage.card(product.name)
        await expect(card.getByRole('img', { name: product.name })).toBeVisible()
        await expect(card.getByRole('heading', { name: product.name })).toBeVisible()
        await expect(card.getByText(/zł/)).toBeVisible()
      }
    })

    await test.step('kliknięcie nazwy otwiera stronę produktu', async () => {
      await favoritesPage
        .card(TSHIRT.name)
        .getByRole('heading', { name: TSHIRT.name })
        .getByRole('link')
        .click()
      await expect(page).toHaveURL(new RegExp(`/products/${TSHIRT.slug}$`))
    })
  })

  test('FR-08.AC-2: produkt ulubiony tylko na koncie A nie pojawia się na liście konta B', async ({
    testUser,
    otherUser,
    loginPage,
    favoritesPage,
  }) => {
    await test.step('konto A ma ulubiony T-shirt, konto B tylko świecę', async () => {
      await addFavorites(otherUser.id, [TSHIRT.id])
      await addFavorites(testUser.id, [CANDLE.id])
    })

    await test.step('konto B widzi na liście wyłącznie swoją świecę', async () => {
      await loginPage.login(testUser.email, testUser.password)
      await favoritesPage.open()
      await favoritesPage.expectProductNames([CANDLE.name])
      await expect(favoritesPage.card(TSHIRT.name)).toHaveCount(0)
    })
  })

  test('FR-08.AC-3: ulubiony produkt ze stanem 0 jest oznaczony „Niedostępny” i bez przycisku koszyka', async ({
    testUser,
    loginPage,
    favoritesPage,
  }) => {
    await addFavorites(testUser.id, [SNEAKERS.id])
    await loginPage.login(testUser.email, testUser.password)
    await favoritesPage.open()

    const card = favoritesPage.card(SNEAKERS.name)
    await expect(card).toBeVisible()
    await expect(card.getByText('Niedostępny')).toBeVisible()
    await expect(favoritesPage.addToCartButton(SNEAKERS.name)).toHaveCount(0)
  })

  test('FR-08.AC-4: produkt dodany do ulubionych jako ostatni jest na liście pierwszy', async ({
    testUser,
    loginPage,
    favoritesPage,
  }) => {
    // Added in this order: T-shirt, candle, powerbank (the newest).
    await addFavorites(testUser.id, [TSHIRT.id, CANDLE.id, POWERBANK.id])
    await loginPage.login(testUser.email, testUser.password)
    await favoritesPage.open()

    await favoritesPage.expectProductNames([POWERBANK.name, CANDLE.name, TSHIRT.name])
  })

  test('FR-09.AC-1: menu konta na Profil, Historia zamówień i Program lojalnościowy prowadzi do listy', async ({
    page,
    testUser,
    loginPage,
    favoritesPage,
  }) => {
    await loginPage.login(testUser.email, testUser.password)

    for (const path of ['/account/profile', '/account/orders', '/account/loyalty']) {
      await test.step(`pozycja „Ulubione” na ${path}`, async () => {
        await page.goto(path)
        await favoritesPage.openFromAccountMenu()
        await expect(page).toHaveURL(/\/account\/favorites$/)
        await expect(page.getByRole('heading', { name: 'Ulubione', level: 1 })).toBeVisible()
      })
    }
  })

  test('FR-10.AC-1: serce na liście usuwa produkt od razu, bez przeładowania, także po odświeżeniu i w katalogu', async ({
    page,
    testUser,
    loginPage,
    favoritesPage,
    catalogPage,
  }) => {
    await addFavorites(testUser.id, [TSHIRT.id, CANDLE.id])
    await loginPage.login(testUser.email, testUser.password)
    await favoritesPage.open()
    await expect(favoritesPage.cards()).toHaveCount(2)

    await test.step('kliknięcie serca usuwa produkt bez przeładowania strony', async () => {
      // A marker on window disappears when the page is reloaded.
      await page.evaluate(() => {
        ;(window as unknown as { __noReload: boolean }).__noReload = true
      })
      await favoritesPage.heart(TSHIRT.name).click()
      await expect(favoritesPage.card(TSHIRT.name)).toHaveCount(0)
      await favoritesPage.expectProductNames([CANDLE.name])
      expect(
        await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)
      ).toBe(true)
    })

    await test.step('po przeładowaniu produktu nadal nie ma na liście', async () => {
      await page.reload()
      await favoritesPage.expectProductNames([CANDLE.name])
      expect(await favoriteProductIds(testUser.id)).toEqual([CANDLE.id])
    })

    await test.step('w katalogu serce usuniętego produktu jest puste', async () => {
      await catalogPage.open()
      await expect(catalogPage.heart(TSHIRT.name)).toHaveAttribute('aria-pressed', 'false')
      await expect(catalogPage.heart(CANDLE.name)).toHaveAttribute('aria-pressed', 'true')
    })
  })

  test('FR-10.AC-2: nieudane usunięcie przywraca produkt na liście z wypełnionym sercem', async ({
    page,
    testUser,
    loginPage,
    favoritesPage,
  }) => {
    await addFavorites(testUser.id, [TSHIRT.id, CANDLE.id])
    await loginPage.login(testUser.email, testUser.password)
    await favoritesPage.open()
    await favoritesPage.expectProductNames([CANDLE.name, TSHIRT.name])

    await test.step('zapis usunięcia kończy się błędem sieci', async () => {
      // The removal is a server action: a POST to the page URL with the Next-Action header.
      await page.route('**/account/favorites', (route) => {
        const request = route.request()
        return request.method() === 'POST' && request.headers()['next-action']
          ? route.abort('failed')
          : route.continue()
      })
      const failedRequest = page.waitForEvent('requestfailed')
      await favoritesPage.heart(TSHIRT.name).click()
      await failedRequest
    })

    await test.step('produkt jest znów na liście, na swoim miejscu, z wypełnionym sercem', async () => {
      await favoritesPage.expectProductNames([CANDLE.name, TSHIRT.name])
      await expect(favoritesPage.heart(TSHIRT.name)).toHaveAttribute('aria-pressed', 'true')
    })

    await test.step('po przeładowaniu produkt dalej jest na liście', async () => {
      await page.unroute('**/account/favorites')
      await page.reload()
      await favoritesPage.expectProductNames([CANDLE.name, TSHIRT.name])
      expect((await favoriteProductIds(testUser.id)).sort()).toEqual([CANDLE.id, TSHIRT.id].sort())
    })
  })

  test('FR-10.AC-3: usunięcie ostatniego produktu od razu pokazuje pustą listę', async ({
    page,
    testUser,
    loginPage,
    favoritesPage,
  }) => {
    await addFavorites(testUser.id, [TSHIRT.id])
    await loginPage.login(testUser.email, testUser.password)
    await favoritesPage.open()
    await expect(favoritesPage.cards()).toHaveCount(1)

    await page.evaluate(() => {
      ;(window as unknown as { __noReload: boolean }).__noReload = true
    })
    await favoritesPage.heart(TSHIRT.name).click()

    await favoritesPage.expectEmpty()
    expect(
      await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)
    ).toBe(true)
  })

  test('FR-11.AC-1: zalogowany bez ulubionych widzi komunikat i link do sklepu, bez kart produktów', async ({
    testUser,
    loginPage,
    favoritesPage,
  }) => {
    await loginPage.login(testUser.email, testUser.password)
    await favoritesPage.open()

    await favoritesPage.expectEmpty()
  })

  test('FR-12.AC-1: gość otwiera adres listy, loguje się i trafia na listę', async ({
    page,
    testUser,
    loginPage,
    favoritesPage,
  }) => {
    await addFavorites(testUser.id, [TSHIRT.id])

    await test.step('gość trafia na stronę logowania', async () => {
      await favoritesPage.open()
      await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Ffavorites/)
    })

    await test.step('po zalogowaniu widzi listę', async () => {
      await loginPage.submit(testUser.email, testUser.password)
      await expect(page).toHaveURL(/\/account\/favorites$/)
      await favoritesPage.expectProductNames([TSHIRT.name])
    })
  })

  test('FR-12.AC-2: ulubione gościa pojawiają się na liście po zalogowaniu bez ręcznego odświeżania', async ({
    page,
    testUser,
    loginPage,
    favoritesPage,
    catalogPage,
  }) => {
    await test.step('gość dodaje produkt do ulubionych w katalogu, konto nie ma ulubionych', async () => {
      await catalogPage.open()
      const heart = catalogPage.heart(TSHIRT.name)
      await expect(heart).toHaveAttribute('aria-pressed', 'false')
      await heart.click()
      await expect(heart).toHaveAttribute('aria-pressed', 'true')
      expect(await favoriteProductIds(testUser.id)).toEqual([])
    })

    await test.step('gość otwiera adres listy i loguje się', async () => {
      await favoritesPage.open()
      await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Ffavorites/)
      await loginPage.submit(testUser.email, testUser.password)
      await expect(page).toHaveURL(/\/account\/favorites$/)
    })

    await test.step('lista pokazuje produkt gościa bez odświeżania strony', async () => {
      await favoritesPage.expectProductNames([TSHIRT.name])
      expect(await favoriteProductIds(testUser.id)).toEqual([TSHIRT.id])
    })
  })

  test('FR-13.AC-1: „Dodaj do koszyka” na liście wkłada 1 sztukę, a produkt zostaje na liście', async ({
    testUser,
    loginPage,
    favoritesPage,
    cartPage,
  }) => {
    await addFavorites(testUser.id, [TSHIRT.id])
    await loginPage.login(testUser.email, testUser.password)
    await favoritesPage.open()
    await cartPage.expectServerCart({})

    await favoritesPage.addToCartButton(TSHIRT.name).click()

    await cartPage.expectServerCart({ [TSHIRT.id]: 1 })
    await favoritesPage.expectProductNames([TSHIRT.name])
    await expect(favoritesPage.heart(TSHIRT.name)).toHaveAttribute('aria-pressed', 'true')
  })
})
