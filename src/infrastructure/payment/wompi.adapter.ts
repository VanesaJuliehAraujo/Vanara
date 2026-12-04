import crypto from 'crypto'
import {
  IPaymentService,
  CreatePaymentLinkInput,
  CreatePaymentLinkOutput,
  WompiWebhookPayload,
} from '@/application/ports/services/payment.service'

// Wompi tiene dos entornos:
// - Sandbox: para pruebas (pub_test_..., prv_test_...)
// - Producción: para cobrar de verdad (pub_prod_..., prv_prod_...)
// La clave pública va en el frontend; la privada nunca sale del servidor.

const WOMPI_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://checkout.wompi.co/p/'
  : 'https://checkout.wompi.co/p/'   // Wompi usa la misma URL; el entorno lo define la clave

export class WompiAdapter implements IPaymentService {

  // ── Crear URL de checkout ──────────────────────────────────────────────────
  // Wompi funciona con parámetros en la URL — no necesita una llamada a su API.
  // El frontend abre esta URL y Wompi se encarga de todo el flujo de pago.
  //
  // IMPORTANTE: el `integrity` es un hash de seguridad que Wompi verifica.
  // Si alguien manipula el monto en la URL, el hash no coincide y Wompi rechaza el pago.

  createCheckoutUrl(input: CreatePaymentLinkInput): string {
    const integritySecret = process.env.WOMPI_INTEGRITY_SECRET!
    const publicKey       = process.env.WOMPI_PUBLIC_KEY!

    // Wompi calcula el integrity así: SHA256(reference + amount + currency + secret)
    const integrityString = `${input.wompiReference}${input.amountInCents}COP${integritySecret}`
    const integrity = crypto
      .createHash('sha256')
      .update(integrityString)
      .digest('hex')

    const params = new URLSearchParams({
      'public-key':          publicKey,
      currency:              'COP',
      'amount-in-cents':     String(input.amountInCents),
      reference:             input.wompiReference,
      'customer-data:email': input.customerEmail,
      'customer-data:full-name': input.customerName,
      'redirect-url':        input.redirectUrl,
      integrity,
    })

    return `${WOMPI_BASE_URL}?${params.toString()}`
  }

  // ── Verificar firma del webhook ────────────────────────────────────────────
  // Wompi firma cada webhook para que podamos confirmar que viene realmente de Wompi
  // y no de alguien que intenta marcar pedidos como pagados.
  //
  // Cómo funciona:
  // 1. Wompi concatena los valores de las propiedades firmadas + nuestro secret + timestamp
  // 2. Aplica SHA256 a esa cadena
  // 3. El resultado debe coincidir con el checksum que envía

  verifyWebhookSignature(payload: WompiWebhookPayload): boolean {
    const eventsSecret = process.env.WOMPI_EVENTS_SECRET!

    // Construir la cadena a firmar con los valores de las propiedades indicadas
    const transaction   = payload.data.transaction
    const propValues    = payload.signature.properties.map((prop) => {
      // Las propiedades tienen el formato "transaction.id", "transaction.status", etc.
      const key = prop.replace('transaction.', '') as keyof typeof transaction
      return transaction[key]
    })

    const stringToHash = `${propValues.join('')}${payload.timestamp}${eventsSecret}`
    const expectedHash = crypto
      .createHash('sha256')
      .update(stringToHash)
      .digest('hex')

    return expectedHash === payload.signature.checksum
  }
}
