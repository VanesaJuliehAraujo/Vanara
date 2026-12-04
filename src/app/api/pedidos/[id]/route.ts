import { prisma }              from '@/infrastructure/database/prisma-client'
import { ok, handleError } from '@/app/api/_lib/api-response'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const order = await prisma.order.findUnique({
      where: { id },
    })

    if (!order) throw new Error('Pedido no encontrado')

    return ok({
      orderNumber:   order.orderNumber,
      status:        order.status,
      customerName:  order.customerName,
      customerEmail: order.customerEmail,
      total:         order.total,
    })
  } catch (e) {
    return handleError(e)
  }
}
