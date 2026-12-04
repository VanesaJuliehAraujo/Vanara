import { IOrderRepository } from '@/application/ports/repositories/order.repository'
import { OrderStatus }       from '@prisma/client'

// Cuando el admin actualiza el estado sin registrar guía
export type UpdateOrderStatusInput = {
  orderId: string
  status:  OrderStatus
}

// Cuando el admin registra la guía de envío (pasa a ENVIADO automáticamente)
export type RegisterTrackingInput = {
  orderId:        string
  company:        string
  trackingNumber: string
}

export class UpdateOrderStatusUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(input: UpdateOrderStatusInput): Promise<void> {
    const order = await this.orderRepository.findById(input.orderId)
    if (!order) throw new Error(`Pedido no encontrado: ${input.orderId}`)

    // No se puede pasar a un estado anterior ni cambiar un pedido cancelado
    const finalStates: OrderStatus[] = [OrderStatus.ENTREGADO, OrderStatus.CANCELADO]
    if (finalStates.includes(order.status)) {
      throw new Error(`El pedido ${order.orderNumber} ya está en estado final: ${order.status}`)
    }

    if (input.status === OrderStatus.CANCELADO) {
      // El cancel devuelve el stock automáticamente (lógica en el repositorio)
      await this.orderRepository.cancel(input.orderId)
      return
    }

    await this.orderRepository.updateStatus(input.orderId, input.status)
  }

  // Registra guía y pasa el pedido a ENVIADO (HU-24)
  // El correo de notificación al cliente se dispara desde la API route
  async registerTracking(input: RegisterTrackingInput): Promise<void> {
    const order = await this.orderRepository.findById(input.orderId)
    if (!order) throw new Error(`Pedido no encontrado: ${input.orderId}`)

    await this.orderRepository.updateTracking(
      input.orderId,
      input.company,
      input.trackingNumber,
    )
  }
}
