import { NextRequest }                    from 'next/server'
import { z }                              from 'zod'
import { ok, handleError }               from '../../../../_lib/api-response'
import { updateOrderStatusUseCase, emailService } from '../../../../_lib/container'
import { PrismaOrderRepository }         from '@/infrastructure/database/repositories/prisma-order.repository'

const bodySchema = z.object({
  company:        z.string().min(1, 'La transportadora es obligatoria'),
  trackingNumber: z.string().min(1, 'El número de guía es obligatorio'),
})

const orderRepo = new PrismaOrderRepository()

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const body   = await request.json()
    const input  = bodySchema.parse(body)

    // 1. Registrar guía y cambiar estado a ENVIADO
    await updateOrderStatusUseCase.registerTracking({
      orderId:        id,
      company:        input.company,
      trackingNumber: input.trackingNumber,
    })

    // 2. Buscar el pedido para obtener los datos del cliente
    const order = await orderRepo.findById(id)

    // 3. Enviar correo de notificación de envío (HU-11)
    if (order) {
      await emailService.sendShippingNotification({
        to:              order.customerEmail,
        customerName:    order.customerName,
        orderNumber:     order.orderNumber,
        trackingCompany: input.company,
        trackingNumber:  input.trackingNumber,
        city:            order.city,
      })
    }

    return ok({ message: 'Guía registrada y cliente notificado' })
  } catch (error) {
    return handleError(error)
  }
}
