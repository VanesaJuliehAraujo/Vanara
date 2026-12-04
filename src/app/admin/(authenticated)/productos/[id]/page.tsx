import Link           from 'next/link'
import { notFound }   from 'next/navigation'
import { prisma }     from '@/infrastructure/database/prisma-client'
import { ProductForm } from '../ProductForm'

export default async function EditarProductoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const product = await prisma.product.findUnique({
    where:   { id },
    include: {
      variants:     { orderBy: [{ size: 'asc' }, { color: 'asc' }] },
      galleryItems: { orderBy: { createdAt: 'asc' } },
    },
  })

  if (!product) notFound()

  const initial = {
    id:           product.id,
    name:         product.name,
    description:  product.description,
    material:     product.material,
    measurements: product.measurements ?? '',
    category:     product.category,
    audience:     product.audience,
    isVisible:    product.isVisible,
    variants:     product.variants.map((v) => ({
      id: v.id, size: v.size, color: v.color, price: v.price,
    })),
    galleryItems: product.galleryItems.map((g) => ({
      id: g.id, imageUrl: g.imageUrl, embroideryType: g.embroideryType, isVisible: g.isVisible,
    })),
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/productos" className="text-[#7c6aad] hover:text-[#4a3570] text-sm">
          ← Productos
        </Link>
        <span className="text-[#ddd5f0]">/</span>
        <h2 className="text-2xl font-bold text-[#4a3570]">{product.name}</h2>
      </div>

      <ProductForm initial={initial} />
    </div>
  )
}
