import { expect, type Locator, type Page } from '@playwright/test'

// Page object for /login. Locators come from roles and labels, not CSS classes.
export class LoginPage {
  private readonly emailInput: Locator
  private readonly passwordInput: Locator
  private readonly submitButton: Locator

  constructor(private readonly page: Page) {
    this.emailInput = page.getByRole('textbox', { name: 'E-mail' })
    this.passwordInput = page.getByRole('textbox', { name: 'Hasło' })
    this.submitButton = page.getByRole('button', { name: 'Zaloguj się' })
  }

  async login(email: string, password: string) {
    await this.page.goto('/login')
    await this.submit(email, password)
  }

  // Fills in and sends the form on the page that is open now. Keeps the `next` parameter of the
  // current URL, so it is the way to log in after a redirect from a protected page.
  async submit(email: string, password: string) {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    // Wait for the API answer, not for a URL change: the redirect target depends on the page.
    await Promise.all([
      this.page.waitForResponse(
        (r) => r.url().endsWith('/api/auth/login') && r.request().method() === 'POST'
      ),
      this.submitButton.click(),
    ])
    await expect(this.page).not.toHaveURL(/\/login/)
  }
}
