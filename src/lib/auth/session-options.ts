import { SessionOptions } from 'iron-session'

export type AdminSession = {
  isLoggedIn: boolean
  email:      string
}

export const sessionOptions: SessionOptions = {
  password:   process.env.NEXTAUTH_SECRET!,
  cookieName: 'vanara_admin_session',
  cookieOptions: {
    secure:   process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge:   60 * 60 * 8,
  },
}
