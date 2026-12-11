'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Heart } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useCart } from '@/hooks/useCart'
import { useFavoritesStore } from '@/store/favorites'
import { getDbFavoriteProducts, mergeGuestFavorites, setDbFavorite } from '@/lib/actions/favorites'
import { formatPrice } from '@/lib/format'

export interface FavoriteListProduct {
  id: string
  slug: string
  name: string
  price: number
  imageUrl: string
  stock: number
}

interface FavoritesListProps {
  initialProducts: FavoriteListProduct[]
}

// FR-08, FR-10: favorites list of the logged-in user, the heart removes a product from it
export function FavoritesList({ initialProducts }: FavoritesListProps) {
  const [products, setProducts] = useState(initialProducts)
  const { addItem, loading, isLoggedIn, error: cartError, clearError } = useCart()

  // Cart messages (e.g. the BR-01 limit) disappear after a moment, like on the catalog cards
  useEffect(() => {
    if (!cartError) return
    const timer = setTimeout(() => clearError(), 3000)
    return () => clearTimeout(timer)
  }, [cartError, clearError])

  // FR-12, FR-05: favorites saved in the browser as a guest are moved to the account here, because
  // the list is the first page after logging in. Then the list is read again, without a reload.
  useEffect(() => {
    let active = true
    async function mergeGuestIntoAccount() {
      await useFavoritesStore.persist.rehydrate()
      const guest = useFavoritesStore.getState().productIds
      if (guest.length === 0) return
      const result = await mergeGuestFavorites(guest)
      if (!result.success) return
      useFavoritesStore.getState().clear()
      const merged = await getDbFavoriteProducts()
      if (active) setProducts(merged)
    }
    mergeGuestIntoAccount().catch(() => {
      // Merge failed: the guest favorites stay in the browser and the list shows the account only
    })
    return () => {
      active = false
    }
  }, [])

  // FR-10: the product disappears at once, the save runs in the background.
  // When the save fails (error result or network error) the product returns to its place.
  async function removeFavorite(productId: string) {
    const index = products.findIndex((p) => p.id === productId)
    if (index === -1) return
    const removed = products[index]
    setProducts((list) => list.filter((p) => p.id !== productId))

    let saved = false
    try {
      const result = await setDbFavorite(productId, false)
      saved = !('error' in result)
    } catch {
      saved = false
    }

    if (!saved) {
      // The error message text is out of scope (P6)
      setProducts((list) =>
        list.some((p) => p.id === productId)
          ? list
          : [...list.slice(0, index), removed, ...list.slice(index)]
      )
    }
  }

  // FR-11: empty list, same pattern as the order history
  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="mb-4">Nie masz jeszcze ulubionych produktów.</p>
        <Link href="/products" className="text-blue-600 hover:underline">
          Przejdź do sklepu →
        </Link>
      </div>
    )
  }

  return (
    <>
      {cartError && (
        <p role="alert" className="mb-4 text-sm text-red-600 bg-red-50 rounded px-3 py-2">
          {cartError}
        </p>
      )}
      <ul aria-label="Ulubione produkty" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {products.map((product) => (
          <li
            key={product.id}
            className="relative rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden flex flex-col"
          >
            <button
              type="button"
              aria-pressed={true}
              aria-label="Usuń z ulubionych"
              onClick={() => removeFavorite(product.id)}
              className="absolute right-2 top-2 z-10 rounded-full bg-white/90 p-1.5 shadow hover:bg-white"
            >
              <Heart className="size-5 fill-red-500 text-red-500" />
            </button>
            <div className="aspect-square overflow-hidden bg-gray-100">
              <Image
                src={product.imageUrl || '/images/product.svg'}
                alt={product.name}
                width={600}
                height={400}
                unoptimized
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex flex-col gap-2">
              <h2 className="font-semibold text-gray-900">
                <Link href={`/products/${product.slug}`} className="hover:text-blue-600">
                  {product.name}
                </Link>
              </h2>
              <p className="text-lg font-bold text-blue-600">{formatPrice(product.price)}</p>
              {/* FR-07: out-of-stock products stay on the list but cannot be bought */}
              {product.stock === 0 ? (
                <Badge variant="destructive" className="self-start">
                  Niedostępny
                </Badge>
              ) : (
                // FR-13: adds 1 piece, the product stays on the list. Disabled until the session is
                // known, otherwise the click would go to the guest cart.
                <Button
                  size="sm"
                  className="w-full"
                  disabled={loading || !isLoggedIn}
                  onClick={() => addItem({ ...product, imageUrl: product.imageUrl || '' }, 1)}
                >
                  {loading ? 'Dodawanie…' : 'Dodaj do koszyka'}
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
