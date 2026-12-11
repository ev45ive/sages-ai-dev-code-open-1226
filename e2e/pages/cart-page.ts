import { expect, type Locator, type Page } from '@playwright/test'

// Page object for /cart.
export class CartPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/cart')
  }

  // Row of one cart line. The product image is the only element with the product name as its label.
  private row(productName: string): Locator {
    return this.page.getByRole('img', { name: productName }).locator('xpath=..')
  }

  async expectLineQuantity(productName: string, quantity: number) {
    await expect(this.row(productName).getByText(String(quantity), { exact: true })).toBeVisible()
  }

  async expectItemCount(count: number) {
    await expect(this.page.getByRole('heading', { name: `Koszyk (${count} szt.)` })).toBeVisible()
  }

  // Server-side cart as { productId: quantity }. This is the source of truth for the merge.
  // It is polled because the cart list loads asynchronously.
  async expectServerCart(expected: Record<string, number>) {
    await expect.poll(() => this.serverCart()).toEqual(expected)
  }

  private async serverCart(): Promise<Record<string, number>> {
    const res = await this.page.request.get('/api/cart')
    const items: { productId: string; quantity: number }[] = await res.json()
    return Object.fromEntries(items.map((i) => [i.productId, i.quantity]))
  }
}
