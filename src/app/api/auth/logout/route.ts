import { ok }             from '../../_lib/api-response'
import { getAdminSession } from '@/lib/auth/session'

export async function POST() {
  const session = await getAdminSession()
  session.destroy() // borra la cookie de sesión
  return ok({ message: 'Sesión cerrada' })
}
