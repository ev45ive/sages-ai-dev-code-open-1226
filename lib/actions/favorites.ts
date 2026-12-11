'use server'
import { getSessionUser } from '@/lib/session'
import { getFavoriteIds, getFavoriteProducts, mergeFavorites, setFavorite } from '@/lib/favorites'

export async function getDbFavoriteIds(): Promise<string[]> {
  const user = await getSessionUser()
  if (!user) return []
  return getFavoriteIds(user.id)
}

// FR-08: products of the logged-in user's favorites list
export async function getDbFavoriteProducts() {
  const user = await getSessionUser()
  if (!user) return []
  return getFavoriteProducts(user.id)
}

export async function setDbFavorite(productId: string, favorite: boolean) {
  const user = await getSessionUser()
  if (!user) return { error: 'Zaloguj się, aby zapisać ulubione.' }
  return setFavorite(user.id, productId, favorite)
}

// FR-05: wywoływane po zalogowaniu, z listą ulubionych gościa z localStorage
export async function mergeGuestFavorites(productIds: string[]) {
  const user = await getSessionUser()
  if (!user || productIds.length === 0) return { success: true as const }
  return mergeFavorites(user.id, productIds)
}
