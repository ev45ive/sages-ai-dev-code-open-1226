import { db } from '@/lib/db'

// Bez 'use server': funkcje przyjmują userId, więc nie mogą być publicznymi akcjami.

export async function getFavoriteIds(userId: string): Promise<string[]> {
  const rows = await db.favoriteProduct.findMany({
    where: { userId },
    select: { productId: true },
    orderBy: { createdAt: 'asc' },
  })
  return rows.map((r) => r.productId)
}

// FR-08: products on the favorites list, the most recently added first.
export async function getFavoriteProducts(userId: string) {
  const rows = await db.favoriteProduct.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      product: {
        select: { id: true, slug: true, name: true, price: true, imageUrl: true, stock: true },
      },
    },
  })
  return rows.map((r) => r.product)
}

// FR-01, FR-04: dodanie lub usunięcie (przełącznik). Stan magazynowy nie blokuje (FR-07).
export async function setFavorite(
  userId: string,
  productId: string,
  favorite: boolean
): Promise<{ success: true } | { error: string }> {
  if (!favorite) {
    await db.favoriteProduct.deleteMany({ where: { userId, productId } })
    return { success: true }
  }

  const product = await db.product.findUnique({ where: { id: productId }, select: { id: true } })
  if (!product) return { error: 'Produkt nie istnieje.' }

  await db.favoriteProduct.upsert({
    where: { userId_productId: { userId, productId } },
    create: { userId, productId },
    update: {},
  })
  return { success: true }
}

// FR-05: scalenie ulubionych gościa z kontem po zalogowaniu. Idempotentne.
export async function mergeFavorites(
  userId: string,
  productIds: string[]
): Promise<{ success: true }> {
  for (const productId of new Set(productIds)) {
    const product = await db.product.findUnique({ where: { id: productId }, select: { id: true } })
    if (!product) continue
    await db.favoriteProduct.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: {},
    })
  }
  return { success: true }
}
