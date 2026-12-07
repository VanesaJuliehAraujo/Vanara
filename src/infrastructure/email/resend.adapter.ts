import { Resend } from 'resend'
import {
  IEmailService,
  OrderConfirmationEmail,
  ShippingNotificationEmail,
} from '@/application/ports/services/email.service'

// Instancia lazy: se crea solo cuando se envía el primer email
// Evita que falle al arrancar si RESEND_API_KEY no está configurada aún
let _resend: Resend | null = null
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY)
  return _resend
}

// Formatea un número como precio en COP: 50000 → "$50.000"
function formatCOP(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style:    'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount)
}

export class ResendAdapter implements IEmailService {

  // ── Correo 1: Confirmación de compra (HU-10) ────────────────────────────────
  async sendOrderConfirmation(data: OrderConfirmationEmail): Promise<void> {
    if (!process.env.RESEND_API_KEY) { console.warn('RESEND_API_KEY no configurada, email omitido'); return }
    const itemsHtml = data.items.map((item) => `
      <tr>
        <td style="padding:8px 0; border-bottom:1px solid #f0ecf8;">
          <strong>${item.productName}</strong><br/>
          <span style="color:#888; font-size:13px;">
            Talla: ${item.variantSize} · Color: ${item.variantColor}
          </span><br/>
          <span style="color:#888; font-size:13px;">
            Bordado: ${item.embroideryType}
            ${item.embroideryText ? ` · "${item.embroideryText}"` : ''}
          </span>
        </td>
        <td style="padding:8px 0; border-bottom:1px solid #f0ecf8; text-align:right; white-space:nowrap;">
          ${item.quantity} × ${formatCOP(item.unitPrice)}
        </td>
      </tr>
    `).join('')

    const html = `
      <!DOCTYPE html>
      <html lang="es">
      <head><meta charset="UTF-8"/></head>
      <body style="margin:0; padding:0; background:#faf8fd; font-family:Georgia,serif; color:#4a3570;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center" style="padding:40px 20px;">
              <table width="560" cellpadding="0" cellspacing="0" style="background:#fff; border-radius:8px; overflow:hidden;">

                <!-- Encabezado -->
                <tr>
                  <td style="background:#4a3570; padding:32px; text-align:center;">
                    <h1 style="color:#f2eefb; margin:0; font-size:24px; letter-spacing:2px;">VANARA</h1>
                    <p style="color:#b89fd4; margin:8px 0 0; font-size:13px;">Textiles bordados para bebé</p>
                  </td>
                </tr>

                <!-- Cuerpo -->
                <tr>
                  <td style="padding:32px;">
                    <p style="margin:0 0 16px;">Hola <strong>${data.customerName}</strong>,</p>
                    <p style="margin:0 0 24px; color:#666;">
                      Recibimos tu pedido y ya estamos bordándolo con amor. 🧵
                    </p>

                    <!-- Número de pedido -->
                    <div style="background:#faf8fd; border-radius:6px; padding:16px; text-align:center; margin-bottom:24px;">
                      <p style="margin:0; font-size:12px; color:#888; text-transform:uppercase; letter-spacing:1px;">Número de pedido</p>
                      <p style="margin:4px 0 0; font-size:22px; font-weight:bold; color:#4a3570;">${data.orderNumber}</p>
                    </div>

                    <!-- Productos -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
                      ${itemsHtml}
                    </table>

                    <!-- Totales -->
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding:4px 0; color:#666;">Subtotal</td>
                        <td style="padding:4px 0; text-align:right;">${formatCOP(data.subtotal)}</td>
                      </tr>
                      ${data.discountAmount > 0 ? `
                      <tr>
                        <td style="padding:4px 0; color:#27ae60;">${data.discountReason}</td>
                        <td style="padding:4px 0; text-align:right; color:#27ae60;">-${formatCOP(data.discountAmount)}</td>
                      </tr>` : ''}
                      <tr>
                        <td style="padding:4px 0; color:#666;">Envío a ${data.city}</td>
                        <td style="padding:4px 0; text-align:right;">
                          ${data.shippingCost === 0 ? '<span style="color:#27ae60;">Gratis</span>' : formatCOP(data.shippingCost)}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:12px 0 4px; font-size:16px;"><strong>Total</strong></td>
                        <td style="padding:12px 0 4px; text-align:right; font-size:16px;"><strong>${formatCOP(data.total)}</strong></td>
                      </tr>
                    </table>

                    <!-- Tiempo de entrega -->
                    <div style="background:#faf8fd; border-radius:6px; padding:16px; margin-top:24px; text-align:center;">
                      <p style="margin:0; font-size:12px; color:#888; text-transform:uppercase; letter-spacing:1px;">Tiempo estimado de entrega</p>
                      <p style="margin:4px 0 0; font-size:18px; font-weight:bold;">${data.estimatedDays} días</p>
                      <p style="margin:4px 0 0; font-size:12px; color:#888;">12 días de bordado + envío a ${data.city}</p>
                    </div>

                    <p style="margin:24px 0 0; font-size:13px; color:#888;">
                      Recuerda que al ser un producto personalizado, no tiene cambio ni devolución.
                    </p>
                  </td>
                </tr>

                <!-- Pie -->
                <tr>
                  <td style="background:#faf8fd; padding:20px; text-align:center;">
                    <p style="margin:0; font-size:12px; color:#aaa;">
                      Vanara · Textiles bordados para bebé · Colombia
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `

    await getResend().emails.send({
      from:    process.env.EMAIL_FROM!,
      to:      data.to,
      subject: `✅ Pedido confirmado ${data.orderNumber} — Vanara`,
      html,
    })
  }

  // ── Correo 2: Notificación de envío (HU-11) ─────────────────────────────────
  async sendShippingNotification(data: ShippingNotificationEmail): Promise<void> {
    if (!process.env.RESEND_API_KEY) { console.warn('RESEND_API_KEY no configurada, email omitido'); return }
    const html = `
      <!DOCTYPE html>
      <html lang="es">
      <head><meta charset="UTF-8"/></head>
      <body style="margin:0; padding:0; background:#faf8fd; font-family:Georgia,serif; color:#4a3570;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center" style="padding:40px 20px;">
              <table width="560" cellpadding="0" cellspacing="0" style="background:#fff; border-radius:8px; overflow:hidden;">

                <tr>
                  <td style="background:#4a3570; padding:32px; text-align:center;">
                    <h1 style="color:#f2eefb; margin:0; font-size:24px; letter-spacing:2px;">VANARA</h1>
                    <p style="color:#b89fd4; margin:8px 0 0; font-size:13px;">Textiles bordados para bebé</p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:32px;">
                    <p style="margin:0 0 16px;">Hola <strong>${data.customerName}</strong>,</p>
                    <p style="margin:0 0 24px; color:#666;">
                      Tu pedido ya está en camino a <strong>${data.city}</strong>. 📦
                    </p>

                    <div style="background:#faf8fd; border-radius:6px; padding:20px; margin-bottom:24px;">
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="padding:4px 0; color:#888; font-size:13px;">Pedido</td>
                          <td style="padding:4px 0; text-align:right; font-weight:bold;">${data.orderNumber}</td>
                        </tr>
                        <tr>
                          <td style="padding:4px 0; color:#888; font-size:13px;">Transportadora</td>
                          <td style="padding:4px 0; text-align:right; font-weight:bold;">${data.trackingCompany}</td>
                        </tr>
                        <tr>
                          <td style="padding:4px 0; color:#888; font-size:13px;">Número de guía</td>
                          <td style="padding:4px 0; text-align:right; font-weight:bold;">${data.trackingNumber}</td>
                        </tr>
                      </table>
                    </div>

                    <p style="margin:0; font-size:13px; color:#888;">
                      Puedes rastrear tu pedido directamente en el sitio web de ${data.trackingCompany} con el número de guía.
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="background:#faf8fd; padding:20px; text-align:center;">
                    <p style="margin:0; font-size:12px; color:#aaa;">
                      Vanara · Textiles bordados para bebé · Colombia
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `

    await getResend().emails.send({
      from:    process.env.EMAIL_FROM!,
      to:      data.to,
      subject: `📦 Tu pedido ${data.orderNumber} está en camino — Vanara`,
      html,
    })
  }
}
