'use client'
import { useState, useEffect, useCallback } from 'react'
import { useFavoritesStore } from '@/store/favorites'
import { getDbFavoriteIds, mergeGuestFavorites, setDbFavorite } from '@/lib/actions/favorites'

// Ulubione: gość w localStorage, zalogowany w bazie (FR-01, FR-02, FR-05)
export function useFavorites() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [dbIds, setDbIds] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const guestIds = useFavoritesStore((s) => s.productIds)
  const guestToggle = useFavoritesStore((s) => s.toggle)

  useEffect(() => {
    useFavoritesStore.persist.rehydrate()
    let active = true
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((res) => res.json())
      .then((session) => {
        if (active) setIsLoggedIn(!!session.user)
      })
      .catch(() => {
        if (active) setError('Nie udało się sprawdzić sesji. Odśwież stronę.')
      })
    return () => {
      active = false
    }
  }, [])

  const fetchDbIds = useCallback(async () => {
    setDbIds(await getDbFavoriteIds())
  }, [])

  useEffect(() => {
    if (!isLoggedIn) return
    let active = true
    async function load() {
      const guest = useFavoritesStore.getState().productIds
      if (guest.length) {
        const result = await mergeGuestFavorites(guest)
        if (result.success) useFavoritesStore.getState().clear()
      }
      if (active) await fetchDbIds()
    }
    load().catch(() => {
      if (active) setError('Nie udało się połączyć ulubionych. Odśwież stronę.')
    })
    return () => {
      active = false
    }
  }, [isLoggedIn, fetchDbIds])

  const isFavorite = (productId: string) => (isLoggedIn ? dbIds : guestIds).includes(productId)

  // Dla zalogowanego: zmiana widoczna od razu, w razie błędu cofana (FR-04)
  async function toggleFavorite(productId: string) {
    setError(null)
    if (!isLoggedIn) {
      guestToggle(productId)
      return
    }
    const next = !dbIds.includes(productId)
    setDbIds((ids) => (next ? [...ids, productId] : ids.filter((id) => id !== productId)))
    const result = await setDbFavorite(productId, next)
    if ('error' in result && result.error) {
      setError(result.error)
      await fetchDbIds()
    }
  }

  return {
    isLoggedIn,
    isFavorite,
    toggleFavorite,
    error,
    clearError: () => setError(null),
  }
}
