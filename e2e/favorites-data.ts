import { db } from '@/lib/db'

// Saves favorites for a test user straight in the database. The order of the array is the order
// of adding: the last id gets the newest createdAt, so it is the first on the list (FR-08).
export async function addFavorites(userId: string, productIds: string[]) {
  const base = Date.now() - 60_000
  for (const [index, productId] of productIds.entries()) {
    await db.favoriteProduct.create({
      data: { userId, productId, createdAt: new Date(base + index * 1000) },
    })
  }
}

// Ids of the favorites stored for the user. Source of truth for the removal checks.
export async function favoriteProductIds(userId: string): Promise<string[]> {
  const rows = await db.favoriteProduct.findMany({
    where: { userId },
    select: { productId: true },
  })
  return rows.map((r) => r.productId)
}
