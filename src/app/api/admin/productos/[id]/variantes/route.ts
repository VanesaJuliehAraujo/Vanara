import { NextRequest }     from 'next/server'
import { z }              from 'zod'
import { prisma }         from '@/infrastructure/database/prisma-client'
import { ok, created, handleError } from '@/app/api/_lib/api-response'
import { BabySize }       from '@prisma/client'

const createVariantSchema = z.object({
  size:  z.nativeEnum(BabySize),
  color: z.string().min(1, 'El color es obligatorio'),
  price: z.number().int().positive('El precio debe ser mayor a 0'),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: productId } = await params
    const body    = await request.json()
    const input   = createVariantSchema.parse(body)

    // Verificar que el producto exista
    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product) throw new Error('Producto no encontrado')

    // Verificar que no exista ya una variante con el mismo color
    const existing = await prisma.productVariant.findUnique({
      where: { productId_size_color: { productId, size: input.size, color: input.color } },
    })
    if (existing) throw new Error(`Ya existe una variante con el color "${input.color}". Usa un color diferente.`)

    const variant = await prisma.productVariant.create({
      data: { ...input, productId },
    })

    return created({ variant })
  } catch (e) {
    return handleError(e)
  }
}
