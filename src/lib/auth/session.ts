import { SessionOptions, getIronSession } from 'iron-session'
import { cookies } from 'next/headers'

// Qué datos guardamos en la sesión del admin
export type AdminSession = {
  isLoggedIn: boolean
  email:      string
}

// Configuración de la cookie de sesión
export const sessionOptions: SessionOptions = {
  password: process.env.NEXTAUTH_SECRET!, // clave de cifrado (mínimo 32 caracteres)
  cookieName: 'vanara_admin_session',
  cookieOptions: {
    secure:   process.env.NODE_ENV === 'production', // solo HTTPS en producción
    httpOnly: true,   // JavaScript del navegador no puede leer la cookie
    sameSite: 'lax',  // protección básica contra CSRF
    maxAge:   60 * 60 * 8, // sesión dura 8 horas
  },
}

// Helper para obtener la sesión actual en Server Components y Route Handlers
export async function getAdminSession() {
  const cookieStore = await cookies()
  return getIronSession<AdminSession>(cookieStore, sessionOptions)
}
