import Link from 'next/link'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { getDbFavoriteProducts } from '@/lib/actions/favorites'
import { formatPrice } from '@/lib/format'

// FR-08: favorites list of the logged-in user (access is guarded by proxy.ts, FR-12)
export default async function FavoritesPage() {
  const products = await getDbFavoriteProducts()

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Ulubione</h1>
      <ul aria-label="Ulubione produkty" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {products.map((product) => (
          <li
            key={product.id}
            className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden flex flex-col"
          >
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
              {product.stock === 0 && (
                <Badge variant="destructive" className="self-start">
                  Niedostępny
                </Badge>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
