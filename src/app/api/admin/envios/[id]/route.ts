import { NextRequest }      from 'next/server'
import { z }               from 'zod'
import { prisma }          from '@/infrastructure/database/prisma-client'
import { ok, handleError } from '@/app/api/_lib/api-response'

const updateSchema = z.object({
  cost:         z.number().int().min(0),
  deliveryDays: z.number().int().min(1),
})

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const body   = await request.json()
    const input  = updateSchema.parse(body)

    const rate = await prisma.shippingRate.update({
      where: { id },
      data:  { cost: input.cost, deliveryDays: input.deliveryDays },
    })

    return ok(rate)
  } catch (e) {
    return handleError(e)
  }
}
