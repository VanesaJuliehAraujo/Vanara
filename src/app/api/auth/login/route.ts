import { NextRequest }      from 'next/server'
import { z }               from 'zod'
import bcrypt              from 'bcryptjs'
import { ok, handleError } from '../../_lib/api-response'
import { getAdminSession } from '@/lib/auth/session'

const bodySchema = z.object({
  email:    z.string().email('Correo inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
})

export async function POST(request: NextRequest) {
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
      return ok({ error: 'Correo o contraseña incorrectos' }, 401)
    }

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
