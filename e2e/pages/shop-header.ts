import type { Locator, Page } from '@playwright/test'

// Page object for the site header, present on every shop page.
export class ShopHeader {
  private readonly logoutButton: Locator

  constructor(private readonly page: Page) {
    this.logoutButton = page.getByRole('button', { name: 'Wyloguj' })
  }

  async logout() {
    // Logout redirects to /login, so wait for the API answer.
    await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('/api/auth/logout')),
      this.logoutButton.click(),
    ])
  }
}
