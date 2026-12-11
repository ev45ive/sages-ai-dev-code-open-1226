import { expect, type Locator, type Page } from '@playwright/test'

// Page object for /products/[slug] (product details and the add-to-cart button).
export class ProductPage {
  private readonly quantitySelect: Locator
  private readonly addButton: Locator

  constructor(private readonly page: Page) {
    this.quantitySelect = page.getByLabel('Ilość:')
    this.addButton = page.getByRole('button', { name: 'Dodaj do koszyka' })
  }

  async open(slug: string) {
    await this.page.goto(`/products/${slug}`)
    await expect(this.addButton).toBeEnabled()
  }

  // The button adds the quantity selected in the list, so one click covers any amount.
  async addToCart(quantity: number) {
    await this.quantitySelect.selectOption(String(quantity))
    await this.addButton.click()
    // The button is disabled while the request runs. Wait until it is enabled again.
    await expect(this.addButton).toBeEnabled()
  }
}
