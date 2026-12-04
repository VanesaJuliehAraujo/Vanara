import { prisma }        from '@/infrastructure/database/prisma-client'
import { GaleriaActions } from './GaleriaActions'

export default async function GaleriaAdminPage() {
  const [items, products] = await Promise.all([
    prisma.galleryItem.findMany({
      include:  { product: { select: { id: true, name: true } } },
      orderBy:  { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      where:   { isVisible: true },
      select:  { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ])

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-[#4a3570]">Galería</h2>
        <span className="text-sm text-[#7c6aad]">{items.length} imágenes</span>
      </div>

      <GaleriaActions items={items} products={products} />
    </div>
  )
}
