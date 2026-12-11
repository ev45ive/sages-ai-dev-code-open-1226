import type { Locator, Page } from '@playwright/test'

// Page object for the product catalog /products (product cards with a favorites heart).
export class CatalogPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/products')
  }

  // Heart button of one product card. The card root is the nearest ancestor that holds both the
  // heading and the heart; the card has no role or label of its own, hence the xpath.
  heart(productName: string): Locator {
    return this.page
      .getByRole('heading', { name: productName })
      .locator('xpath=ancestor::div[.//button[@aria-pressed]][1]')
      .getByRole('button', { name: /ulubion/i })
  }
}
