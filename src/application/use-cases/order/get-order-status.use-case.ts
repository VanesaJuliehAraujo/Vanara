import { IOrderRepository }  from '@/application/ports/repositories/order.repository'
import { OrderStatus }        from '@prisma/client'

export type GetOrderStatusInput = {
  orderNumber:   string
  customerEmail: string
}

export type GetOrderStatusOutput = {
  orderNumber:    string
  status:         OrderStatus
  statusLabel:    string       // texto en español para mostrar al cliente
  customerName:   string
  items: {
    productName:     string
    variantSize:     string
    variantColor:    string
    quantity:        number
    price:           number
    embroideryType:  string
    embroideryText?: string
    embroideryColor: string
  }[]
  subtotal:       number
  discountAmount: number
  shippingCost:   number
  total:          number
  shippingDays:   number
  estimatedDays:  number
  tracking?: {
    company:       string
    trackingNumber: string
  }
  createdAt: string
}

// Mapa de estados a etiquetas en español
const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDIENTE:     'Esperando confirmación de pago',
  PAGADO:        'Pago confirmado',
  EN_PRODUCCION: 'En producción — bordando tu pedido',
  ENVIADO:       'Enviado — en camino',
  ENTREGADO:     'Entregado',
  CANCELADO:     'Cancelado',
}

export class GetOrderStatusUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(input: GetOrderStatusInput): Promise<GetOrderStatusOutput> {
    // Buscamos por número de pedido Y correo juntos por seguridad:
    // así nadie puede ver el pedido de otro cliente aunque adivine el número
    const order = await this.orderRepository.findByEmailAndOrderNumber(
      input.customerEmail,
      input.orderNumber,
    )

    if (!order) {
      throw new Error(
        'No encontramos un pedido con ese número y correo. Revisa los datos e intenta de nuevo.'
      )
    }

    const preparationDays = Number(process.env.EMBROIDERY_PREPARATION_DAYS ?? 12)

    return {
      orderNumber:    order.orderNumber,
      status:         order.status,
      statusLabel:    STATUS_LABELS[order.status],
      customerName:   order.customerName,
      items: order.items.map((item) => ({
        productName:     item.product.name,
        variantSize:     item.variant.size,
        variantColor:    item.variant.color,
        quantity:        item.quantity,
        price:           item.unitPrice,
        embroideryType:  item.embroideryType,
        embroideryText:  item.embroideryText ?? undefined,
        embroideryColor: item.embroideryColor ?? '',
      })),
      subtotal:       order.subtotal,
      discountAmount: order.discountAmount,
      shippingCost:   order.shippingCost,
      total:          order.total,
      shippingDays:   order.shippingDays,
      estimatedDays:  preparationDays + order.shippingDays,
      ...(order.trackingCompany && order.trackingNumber && {
        tracking: {
          company:        order.trackingCompany,
          trackingNumber: order.trackingNumber,
        },
      }),
      createdAt: order.createdAt.toLocaleDateString('es-CO', {
        day: 'numeric', month: 'long', year: 'numeric',
      }),
    }
  }
}
