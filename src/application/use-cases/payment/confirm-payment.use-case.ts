import { IOrderRepository }  from '@/application/ports/repositories/order.repository'
import { IEmailService }     from '@/application/ports/services/email.service'
import { prisma }            from '@/infrastructure/database/prisma-client'
import { OrderStatus }       from '@prisma/client'

export type ConfirmPaymentInput = {
  wompiReference:    string   // la referencia que enviamos a Wompi al crear el pedido
  wompiTransactionId: string
  status: 'APPROVED' | 'DECLINED' | 'VOIDED' | 'ERROR'
}

export class ConfirmPaymentUseCase {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly emailService:    IEmailService,
  ) {}

  async execute(input: ConfirmPaymentInput): Promise<void> {
    // Buscar el pedido por la referencia de Wompi
    const order = await prisma.order.findUnique({
      where:   { wompiReference: input.wompiReference },
      include: { items: { include: { product: true, variant: true } } },
    })

    if (!order) {
      // Podría ser un webhook duplicado o una referencia desconocida — lo ignoramos
      console.warn(`Webhook recibido para referencia desconocida: ${input.wompiReference}`)
      return
    }

    // Ignorar si el pedido ya fue procesado (Wompi puede enviar el webhook más de una vez)
    if (order.status !== OrderStatus.PENDIENTE) {
      console.info(`Webhook ignorado: pedido ${order.orderNumber} ya está en estado ${order.status}`)
      return
    }

    if (input.status === 'APPROVED') {
      // ── Pago aprobado ────────────────────────────────────────────────────
      // Usar una transacción de BD para que todo ocurra junto o nada ocurra.
      // Si falla el descuento de stock, el estado tampoco cambia.

      await prisma.$transaction(async (tx) => {
        // 1. Cambiar estado a PAGADO y guardar el ID de transacción de Wompi
        await tx.order.update({
          where: { id: order.id },
          data: {
            status:            OrderStatus.PAGADO,
            wompiTransactionId: input.wompiTransactionId,
          },
        })

        // 2. Descontar stock de cada variante (HU-09)
        for (const item of order.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data:  { stock: { decrement: item.quantity } },
          })
        }
      })

      // 3. Enviar correo de confirmación (HU-10)
      await this.emailService.sendOrderConfirmation({
        to:           order.customerEmail,
        customerName: order.customerName,
        orderNumber:  order.orderNumber,
        items: order.items.map((item) => ({
          productName:    item.product.name,
          variantSize:    item.variant.size,
          variantColor:   item.variant.color,
          quantity:       item.quantity,
          unitPrice:      item.unitPrice,
          embroideryType: item.embroideryType,
          embroideryText: item.embroideryText ?? undefined,
        })),
        subtotal:       order.subtotal,
        discountAmount: order.discountAmount,
        discountReason: order.discountAmount > 0 ? '10% descuento primera compra' : null,
        shippingCost:   order.shippingCost,
        total:          order.total,
        estimatedDays:  Number(process.env.EMBROIDERY_PREPARATION_DAYS ?? 12) + order.shippingDays,
        city:           order.city,
      })

    } else {
      // ── Pago rechazado / error ───────────────────────────────────────────
      // Dejamos el pedido en PENDIENTE para que el cliente pueda reintentar.
      // No cancelamos porque el cliente podría intentar con otro método de pago.
      await prisma.order.update({
        where: { id: order.id },
        data:  { wompiTransactionId: input.wompiTransactionId },
      })
    }
  }
}
