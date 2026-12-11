import { FavoritesList } from '@/components/favorites/FavoritesList'
import { getDbFavoriteProducts } from '@/lib/actions/favorites'

// FR-08: favorites list of the logged-in user (access is guarded by proxy.ts, FR-12)
export default async function FavoritesPage() {
  const products = await getDbFavoriteProducts()

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Ulubione</h1>
      <FavoritesList initialProducts={products} />
    </div>
  )
}
