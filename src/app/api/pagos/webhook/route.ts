import { NextRequest, NextResponse } from 'next/server'
import { paymentService, confirmPaymentUseCase } from '../../_lib/container'
import { WompiWebhookPayload } from '@/application/ports/services/payment.service'

// Esta ruta la llama Wompi automáticamente cuando hay un cambio en el pago.
// No la llama el cliente — la llama el servidor de Wompi.
// Por eso no devolvemos mensajes de error al cliente, solo HTTP 200 para
// que Wompi sepa que recibimos el webhook (si no respondemos 200, Wompi reintenta).

export async function POST(request: NextRequest) {
  try {
    const payload: WompiWebhookPayload = await request.json()

    // 1. Solo procesamos eventos de transacciones actualizadas
    if (payload.event !== 'transaction.updated') {
      return NextResponse.json({ received: true }, { status: 200 })
    }

    // 2. Verificar que el webhook viene realmente de Wompi (firma HMAC)
    const isValid = paymentService.verifyWebhookSignature(payload)
    if (!isValid) {
      console.error('Webhook de Wompi con firma inválida')
      // Devolvemos 200 igualmente para no revelar información a un atacante
      return NextResponse.json({ received: true }, { status: 200 })
    }

    const { transaction } = payload.data

    // 3. Procesar el resultado del pago
    await confirmPaymentUseCase.execute({
      wompiReference:     transaction.reference,
      wompiTransactionId: transaction.id,
      status:             transaction.status,
    })

    return NextResponse.json({ received: true }, { status: 200 })

  } catch (error) {
    // Aunque falle internamente, le decimos a Wompi que recibimos el webhook.
    // Si devolvemos un error, Wompi lo reintentará indefinidamente.
    console.error('Error procesando webhook de Wompi:', error)
    return NextResponse.json({ received: true }, { status: 200 })
  }
}
