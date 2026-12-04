import { Order, OrderStatus } from '@prisma/client'
import { prisma } from '../prisma-client'
import {
  IOrderRepository,
  OrderFilters,
  OrderWithItems,
  CreateOrderData,
} from '@/application/ports/repositories/order.repository'

export class PrismaOrderRepository implements IOrderRepository {

  async findAll(filters?: OrderFilters): Promise<OrderWithItems[]> {
    return prisma.order.findMany({
      where: {
        ...(filters?.status        && { status: filters.status }),
        ...(filters?.customerEmail && { customerEmail: filters.customerEmail }),
        ...(filters?.dateFrom || filters?.dateTo ? {
          createdAt: {
            ...(filters.dateFrom && { gte: filters.dateFrom }),
            ...(filters.dateTo   && { lte: filters.dateTo }),
          },
        } : {}),
      },
      include: {
        items: {
          include: {
            product: true,
            variant:  true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  async findById(id: string): Promise<OrderWithItems | null> {
    return prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: true, variant: true } },
      },
    })
  }

  async findByOrderNumber(orderNumber: string): Promise<OrderWithItems | null> {
    return prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: { include: { product: true, variant: true } },
      },
    })
  }

  async findByEmailAndOrderNumber(email: string, orderNumber: string): Promise<OrderWithItems | null> {
    return prisma.order.findFirst({
      where: { customerEmail: email, orderNumber },
      include: {
        items: { include: { product: true, variant: true } },
      },
    })
  }

  // Verifica si el cliente ya hizo una compra antes (para el 10% de descuento)
  async hasCustomerPurchasedBefore(email: string): Promise<boolean> {
    const count = await prisma.order.count({
      where: {
        customerEmail: email,
        status: { not: OrderStatus.CANCELADO },
      },
    })
    return count > 0
  }

  async create(data: CreateOrderData): Promise<Order> {
    const orderNumber = await this.generateOrderNumber()

    return prisma.order.create({
      data: {
        orderNumber,
        customerName:     data.customerName,
        customerEmail:    data.customerEmail,
        customerPhone:    data.customerPhone,
        customerIdNumber: data.customerIdNumber,
        department:       data.department,
        city:             data.city,
        address:          data.address,
        shippingCost:     data.shippingCost,
        shippingDays:     data.shippingDays,
        subtotal:         data.subtotal,
        discountAmount:   data.discountAmount,
        total:            data.total,
        items: {
          create: data.items.map((item) => ({
            productId:      item.productId,
            variantId:      item.variantId,
            quantity:       item.quantity,
            unitPrice:      item.unitPrice,
            embroideryType: item.embroideryType as any,
            embroideryText:  item.embroideryText,
            embroideryColor: item.embroideryColor,
            designId:        item.designId,
          })),
        },
      },
    })
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    return prisma.order.update({
      where: { id },
      data: { status },
    })
  }

  async updateTracking(id: string, company: string, trackingNumber: string): Promise<Order> {
    return prisma.order.update({
      where: { id },
      data: {
        trackingCompany: company,
        trackingNumber,
        status: OrderStatus.ENVIADO,
      },
    })
  }

  // Cancela el pedido y devuelve el stock de cada variante
  async cancel(id: string): Promise<Order> {
    const order = await this.findById(id)
    if (!order) throw new Error(`Pedido ${id} no encontrado`)

    return prisma.$transaction(async (tx) => {
      // Devolver stock por cada ítem
      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        })
      }

      return tx.order.update({
        where: { id },
        data: { status: OrderStatus.CANCELADO },
      })
    })
  }

  // Genera número legible para el cliente: VAN-00001, VAN-00002, etc.
  async generateOrderNumber(): Promise<string> {
    const count = await prisma.order.count()
    const number = String(count + 1).padStart(5, '0')
    return `VAN-${number}`
  }
}
