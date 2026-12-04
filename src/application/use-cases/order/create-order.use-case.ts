import { IOrderRepository }    from '@/application/ports/repositories/order.repository'
import { IProductRepository }   from '@/application/ports/repositories/product.repository'
import { IShippingRepository }  from '@/application/ports/repositories/shipping.repository'
import { EmbroideryType }       from '@prisma/client'

// ─── Input ────────────────────────────────────────────────────────────────────

export type CreateOrderInput = {
  // Datos del cliente (HU-07)
  customerName:     string
  customerEmail:    string
  customerPhone:    string
  customerIdNumber: string

  // Dirección de envío
  department: string
  city:       string
  address:    string

  // Productos del carrito
  items: {
    productId:      string
    variantId:      string
    quantity:       number
    embroideryType: EmbroideryType
    embroideryText?:  string
    embroideryColor?: string
    designId?:        string
  }[]
}

// ─── Output ───────────────────────────────────────────────────────────────────

export type CreateOrderOutput = {
  orderId:         string
  orderNumber:     string
  subtotal:        number
  discountAmount:  number
  discountReason:  string | null  // ej: "10% descuento primera compra"
  shippingCost:    number
  total:           number
  estimatedDays:   number
}

// ─── Caso de uso ──────────────────────────────────────────────────────────────

export class CreateOrderUseCase {
  constructor(
    private readonly orderRepository:    IOrderRepository,
    private readonly productRepository:  IProductRepository,
    private readonly shippingRepository: IShippingRepository,
  ) {}

  async execute(input: CreateOrderInput): Promise<CreateOrderOutput> {

    // ── 1. Validar stock y obtener precios actuales ──────────────────────────
    // Siempre tomamos el precio de la base de datos, NUNCA del frontend.
    // Esto evita que alguien manipule el precio desde el navegador.

    let subtotal = 0
    const validatedItems: {
      productId:      string
      variantId:      string
      quantity:       number
      unitPrice:      number
      embroideryType: EmbroideryType
      embroideryText?:  string
      embroideryColor?: string
      designId?:        string
    }[] = []

    for (const item of input.items) {
      const product = await this.productRepository.findById(item.productId)
      if (!product) throw new Error(`Producto no encontrado: ${item.productId}`)

      const variant = product.variants.find((v) => v.id === item.variantId)
      if (!variant) throw new Error(`Variante no encontrada: ${item.variantId}`)

      // Recargo por bordado combinado (nombre + dibujo)
      const COMBINADO_SURCHARGE = 10000
      const unitPrice = item.embroideryType === 'COMBINADO'
        ? variant.price + COMBINADO_SURCHARGE
        : variant.price

      subtotal += unitPrice * item.quantity
      validatedItems.push({
        ...item,
        unitPrice,
      })
    }

    // ── 2. Calcular costo de envío (HU-08) ───────────────────────────────────

    const shippingRate = await this.shippingRepository.findByCity(input.department, input.city)
    if (!shippingRate) {
      throw new Error(`No tenemos envíos disponibles a ${input.city}, ${input.department}`)
    }

    // Envío gratis si supera el umbral configurado
    const freeShippingThreshold = Number(process.env.FREE_SHIPPING_THRESHOLD ?? 150000)
    const shippingCost = subtotal >= freeShippingThreshold ? 0 : shippingRate.cost

    // ── 3. Aplicar descuento de primera compra (HU-09, HU-26) ────────────────

    let discountAmount = 0
    let discountReason: string | null = null

    const isFirstPurchase = !(await this.orderRepository.hasCustomerPurchasedBefore(
      input.customerEmail,
    ))

    if (isFirstPurchase) {
      const discountPct = Number(process.env.FIRST_PURCHASE_DISCOUNT_PERCENTAGE ?? 10)
      discountAmount = Math.round(subtotal * (discountPct / 100))
      discountReason = `${discountPct}% descuento primera compra`
    }

    // ── 4. Calcular total final ───────────────────────────────────────────────

    const total = subtotal - discountAmount + shippingCost

    // ── 5. Crear el pedido en la base de datos ───────────────────────────────
    // En este punto el pago AÚN NO se ha procesado.
    // El pedido queda pendiente hasta que Wompi confirme el pago.

    const order = await this.orderRepository.create({
      customerName:     input.customerName,
      customerEmail:    input.customerEmail,
      customerPhone:    input.customerPhone,
      customerIdNumber: input.customerIdNumber,
      department:       input.department,
      city:             input.city,
      address:          input.address,
      shippingCost,
      shippingDays:     shippingRate.deliveryDays,
      subtotal,
      discountAmount,
      total,
      items: validatedItems,
    })

    return {
      orderId:        order.id,
      orderNumber:    order.orderNumber,
      subtotal,
      discountAmount,
      discountReason,
      shippingCost,
      total,
      estimatedDays:  Number(process.env.EMBROIDERY_PREPARATION_DAYS ?? 12) + shippingRate.deliveryDays,
    }
  }
}
