import { NextRequest }     from 'next/server'
import { z }              from 'zod'
import { prisma }         from '@/infrastructure/database/prisma-client'
import { ok, handleError } from '@/app/api/_lib/api-response'
import { Category, Audience } from '@prisma/client'

const updateProductSchema = z.object({
  name:         z.string().min(1).optional(),
  description:  z.string().min(1).optional(),
  material:     z.string().min(1).optional(),
  measurements: z.string().optional().nullable(),
  category:     z.nativeEnum(Category).optional(),
  audience:     z.nativeEnum(Audience).optional(),
  isVisible:    z.boolean().optional(),
})

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const product = await prisma.product.findUnique({
      where:   { id },
      include: { variants: { orderBy: [{ size: 'asc' }, { color: 'asc' }] } },
    })
    if (!product) throw new Error('Producto no encontrado')
    return ok(product)
  } catch (e) {
    return handleError(e)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const body   = await request.json()
    const input  = updateProductSchema.parse(body)

    const product = await prisma.product.update({ where: { id }, data: input })
    return ok({ product })
  } catch (e) {
    return handleError(e)
  }
}
