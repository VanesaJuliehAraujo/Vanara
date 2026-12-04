import { NextRequest }           from 'next/server'
import { z }                     from 'zod'
import { ok, handleError }       from '../../_lib/api-response'
import { paymentService }        from '../../_lib/container'
import { prisma }                from '@/infrastructure/database/prisma-client'

// El frontend llama a esta ruta con el ID del pedido
// y recibe la URL de Wompi para redirigir al cliente
const bodySchema = z.object({
  orderId: z.string().cuid('ID de pedido inválido'),
})

export async function POST(request: NextRequest) {
  try {
    const body  = await request.json()
    const input = bodySchema.parse(body)

    // Buscar el pedido
    const order = await prisma.order.findUnique({
      where: { id: input.orderId },
    })

    if (!order) {
      throw new Error(`Pedido no encontrado: ${input.orderId}`)
    }

    if (order.status !== 'PENDIENTE') {
      throw new Error(`El pedido ${order.orderNumber} ya fue procesado`)
    }

    // Generar la URL de checkout de Wompi
    // El total se pasa en CENTAVOS (Wompi así lo pide)
    const checkoutUrl = paymentService.createCheckoutUrl({
      wompiReference: order.wompiReference,
      amountInCents:  order.total * 100,
      customerEmail:  order.customerEmail,
      customerName:   order.customerName,
      redirectUrl:    `${process.env.NEXT_PUBLIC_APP_URL}/pedidos/resultado?orderId=${order.id}`,
    })

    return ok({ checkoutUrl, orderNumber: order.orderNumber })
  } catch (error) {
    return handleError(error)
  }
}
