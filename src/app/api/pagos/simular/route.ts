import { NextRequest } from 'next/server'
import { z }           from 'zod'
import { ok, handleError } from '../../_lib/api-response'
import { confirmPaymentUseCase } from '../../_lib/container'
import { prisma } from '@/infrastructure/database/prisma-client'

// Solo disponible en desarrollo
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return Response.json({ error: 'No disponible en producción' }, { status: 403 })
  }

  try {
    const body    = await request.json()
    const { orderId } = z.object({ orderId: z.string().cuid() }).parse(body)

    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order) throw new Error(`Pedido no encontrado: ${orderId}`)

    await confirmPaymentUseCase.execute({
      wompiReference:     order.wompiReference,
      wompiTransactionId: `sim_${Date.now()}`,
      status:             'APPROVED',
    })

    const redirectUrl = `${process.env.NEXT_PUBLIC_APP_URL}/pedidos/resultado?orderId=${orderId}`
    return ok({ checkoutUrl: redirectUrl })
  } catch (error) {
    return handleError(error)
  }
}
