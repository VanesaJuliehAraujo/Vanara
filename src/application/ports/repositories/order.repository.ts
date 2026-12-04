import { Order, OrderItem, OrderStatus, ProductVariant, Product } from '@prisma/client'

// Tipo completo de un pedido con todos sus ítems y datos relacionados
export type OrderWithItems = Order & {
  items: (OrderItem & {
    product: Product
    variant: ProductVariant
  })[]
}

export type OrderFilters = {
  status?: OrderStatus
  dateFrom?: Date
  dateTo?: Date
  customerEmail?: string
}

// ─── Puerto (contrato) ────────────────────────────────────────────────────────

export interface IOrderRepository {
  findAll(filters?: OrderFilters): Promise<OrderWithItems[]>
  findById(id: string): Promise<OrderWithItems | null>
  findByOrderNumber(orderNumber: string): Promise<OrderWithItems | null>
  findByEmailAndOrderNumber(email: string, orderNumber: string): Promise<OrderWithItems | null>
  hasCustomerPurchasedBefore(email: string): Promise<boolean>
  create(data: CreateOrderData): Promise<Order>
  updateStatus(id: string, status: OrderStatus): Promise<Order>
  updateTracking(id: string, company: string, trackingNumber: string): Promise<Order>
  cancel(id: string): Promise<Order>
  generateOrderNumber(): Promise<string>
}

export type CreateOrderData = {
  customerName: string
  customerEmail: string
  customerPhone: string
  customerIdNumber: string
  department: string
  city: string
  address: string
  shippingCost: number
  shippingDays: number
  subtotal: number
  discountAmount: number
  total: number
  items: {
    productId: string
    variantId: string
    quantity: number
    unitPrice: number
    embroideryType: string
    embroideryText?: string
    embroideryColor?: string
    designId?: string
  }[]
}
