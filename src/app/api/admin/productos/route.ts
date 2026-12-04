import { NextRequest }     from 'next/server'
import { z }              from 'zod'
import { prisma }         from '@/infrastructure/database/prisma-client'
import { ok, created, handleError } from '@/app/api/_lib/api-response'
import { Category, Audience } from '@prisma/client'

const createProductSchema = z.object({
  name:         z.string().min(1, 'El nombre es obligatorio'),
  description:  z.string().min(1, 'La descripción es obligatoria'),
  material:     z.string().min(1, 'El material es obligatorio'),
  measurements: z.string().optional(),
  category:     z.nativeEnum(Category),
  audience:     z.nativeEnum(Audience).default('BEBE'),
  isVisible:    z.boolean().default(true),
})

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include:  { variants: true },
      orderBy:  { createdAt: 'desc' },
    })
    return ok(products)
  } catch (e) {
    return handleError(e)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body  = await request.json()
    const input = createProductSchema.parse(body)

    const product = await prisma.product.create({ data: input })

    return created({ product })
  } catch (e) {
    return handleError(e)
  }
}
