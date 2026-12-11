import { expect, type Locator, type Page } from '@playwright/test'

// Page object for /account/favorites (the favorites list in the account area).
export class FavoritesPage {
  private readonly list: Locator

  constructor(private readonly page: Page) {
    this.list = page.getByRole('list', { name: 'Ulubione produkty' })
  }

  async open() {
    await this.page.goto('/account/favorites')
  }

  // Clicks the "Ulubione" item of the account menu (visible on every account page).
  async openFromAccountMenu() {
    await this.page.getByRole('link', { name: 'Ulubione', exact: true }).click()
  }

  // One card of the list, found by the product name in its heading.
  card(productName: string): Locator {
    return this.list
      .getByRole('listitem')
      .filter({ has: this.page.getByRole('heading', { name: productName }) })
  }

  cards(): Locator {
    return this.list.getByRole('listitem')
  }

  heart(productName: string): Locator {
    return this.card(productName).getByRole('button', { name: /ulubion/i })
  }

  addToCartButton(productName: string): Locator {
    return this.card(productName).getByRole('button', { name: 'Dodaj do koszyka' })
  }

  // Product names in the order shown on the page.
  async productNames(): Promise<string[]> {
    return this.cards().getByRole('heading').allInnerTexts()
  }

  async expectProductNames(expected: string[]) {
    await expect.poll(() => this.productNames()).toEqual(expected)
  }

  async expectEmpty() {
    await expect(this.page.getByText('Nie masz jeszcze ulubionych produktów.')).toBeVisible()
    await expect(this.page.getByRole('link', { name: 'Przejdź do sklepu →' })).toHaveAttribute(
      'href',
      '/products'
    )
    await expect(this.cards()).toHaveCount(0)
  }
}
