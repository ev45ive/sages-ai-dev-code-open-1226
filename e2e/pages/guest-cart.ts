import type { Page } from '@playwright/test'

// Key of the zustand persist store for the guest cart (store/cart.ts).
const GUEST_CART_KEY = 'shopeasy-guest-cart'

// Quantity of one product in the guest cart in localStorage. 0 when the product is absent.
export async function guestQuantity(page: Page, productId: string): Promise<number> {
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
