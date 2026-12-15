import { getIronSession } from 'iron-session'
import { cookies }        from 'next/headers'
export { AdminSession, sessionOptions } from './session-options'
import { AdminSession, sessionOptions } from './session-options'

// Helper para obtener la sesión actual en Server Components y Route Handlers
export async function getAdminSession() {
  const cookieStore = await cookies()
  return getIronSession<AdminSession>(cookieStore, sessionOptions)
}
