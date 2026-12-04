// ─── Puerto de pagos ──────────────────────────────────────────────────────────
// Hoy lo implementa Wompi. Si cambias de pasarela, solo cambias el adaptador.

export type CreatePaymentLinkInput = {
  wompiReference: string   // referencia única que enviamos a Wompi (= wompiReference del Order)
  amountInCents:  number   // total en centavos: $50.000 COP = 5000000
  customerEmail:  string
  customerName:   string
  redirectUrl:    string   // a dónde redirigir al cliente después de pagar
}

export type CreatePaymentLinkOutput = {
  checkoutUrl: string   // URL a la que redirigimos al cliente
}

// Lo que llega en el webhook de Wompi
export type WompiWebhookPayload = {
  event: string
  data: {
    transaction: {
      id:                string
      reference:         string   // nuestra wompiReference
      status:            'APPROVED' | 'DECLINED' | 'VOIDED' | 'ERROR'
      amount_in_cents:   number
      currency:          string
      payment_method_type: string
    }
  }
  signature: {
    checksum:   string
    properties: string[]
  }
  timestamp: number
}

export interface IPaymentService {
  createCheckoutUrl(input: CreatePaymentLinkInput): string
  verifyWebhookSignature(payload: WompiWebhookPayload): boolean
}
