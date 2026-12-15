import { NextRequest, NextResponse } from 'next/server'
import { z }               from 'zod'
import bcrypt              from 'bcryptjs'
import { ok, handleError } from '../../_lib/api-response'
import { getAdminSession } from '@/lib/auth/session'

const bodySchema = z.object({
  email:    z.string().email('Correo inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
})

// Rate limiting en memoria: máx. 5 intentos fallidos por IP cada 15 minutos
const loginAttempts = new Map<string, { count: number; resetAt: number }>()

function getClientIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  const now = Date.now()
  const WINDOW_MS  = 15 * 60 * 1000 // 15 minutos
  const MAX_ATTEMPTS = 5

  const record = loginAttempts.get(ip)
  if (record) {
    if (record.resetAt < now) {
      loginAttempts.delete(ip)
    } else if (record.count >= MAX_ATTEMPTS) {
      const wait = Math.ceil((record.resetAt - now) / 60000)
      return NextResponse.json(
        { success: false, error: `Demasiados intentos fallidos. Intenta de nuevo en ${wait} minutos.` },
        { status: 429 },
      )
    }
  }

  try {
    const body  = await request.json()
    const input = bodySchema.parse(body)

    // Verificar que el correo coincide con el admin configurado
    const adminEmail    = process.env.ADMIN_EMAIL!
    const passwordHash  = process.env.ADMIN_PASSWORD_HASH!

    const emailMatch    = input.email === adminEmail
    const passwordMatch = await bcrypt.compare(input.password, passwordHash)

    // Usamos el mismo mensaje para correo y contraseña incorrectos.
    // Si dijéramos "correo incorrecto", le daríamos pistas a un atacante.
    if (!emailMatch || !passwordMatch) {
      // Registrar intento fallido
      const current = loginAttempts.get(ip)
      if (current && current.resetAt > now) {
        current.count++
      } else {
        loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS })
      }
      return ok({ error: 'Correo o contraseña incorrectos' }, 401)
    }

    // Login exitoso → limpiar intentos
    loginAttempts.delete(ip)

    // Crear la sesión cifrada en la cookie
    const session       = await getAdminSession()
    session.isLoggedIn  = true
    session.email       = adminEmail
    await session.save()

    return ok({ message: 'Sesión iniciada' })
  } catch (error) {
    return handleError(error)
  }
}
