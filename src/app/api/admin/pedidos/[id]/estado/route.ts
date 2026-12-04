import { NextRequest }               from 'next/server'
import { z }                         from 'zod'
import { OrderStatus }               from '@prisma/client'
import { ok, handleError }           from '../../../../_lib/api-response'
import { updateOrderStatusUseCase }  from '../../../../_lib/container'

const bodySchema = z.object({
  status: z.nativeEnum(OrderStatus),
})

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const body   = await request.json()
    const input  = bodySchema.parse(body)

    await updateOrderStatusUseCase.execute({ orderId: id, status: input.status })

    return ok({ message: 'Estado actualizado correctamente' })
  } catch (error) {
    return handleError(error)
  }
}
