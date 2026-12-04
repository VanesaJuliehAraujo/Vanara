// ─── Puerto de correos ────────────────────────────────────────────────────────

// Datos para el correo de confirmación de compra (HU-10)
export type OrderConfirmationEmail = {
  to:          string   // correo del cliente
  customerName: string
  orderNumber:  string
  items: {
    productName:    string
    variantSize:    string
    variantColor:   string
    quantity:       number
    unitPrice:      number
    embroideryType: string
    embroideryText?: string
  }[]
  subtotal:        number
  discountAmount:  number
  discountReason:  string | null
  shippingCost:    number
  total:           number
  estimatedDays:   number
  city:            string
}

// Datos para el correo de envío con guía (HU-11)
export type ShippingNotificationEmail = {
  to:             string
  customerName:   string
  orderNumber:    string
  trackingCompany: string
  trackingNumber:  string
  city:            string
}

export interface IEmailService {
  sendOrderConfirmation(data: OrderConfirmationEmail): Promise<void>
  sendShippingNotification(data: ShippingNotificationEmail): Promise<void>
}
