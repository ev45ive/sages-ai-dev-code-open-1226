'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// Ulubione gościa (FR-02). Zalogowany używa tabeli FavoriteProduct.
interface FavoritesState {
  productIds: string[]
  toggle: (productId: string) => void
  clear: () => void
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      productIds: [],
      toggle: (productId) =>
        set((s) => ({
          productIds: s.productIds.includes(productId)
            ? s.productIds.filter((id) => id !== productId)
            : [...s.productIds, productId],
        })),
      clear: () => set({ productIds: [] }),
    }),
    {
      name: 'shopeasy-guest-favorites',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    }
  )
)
