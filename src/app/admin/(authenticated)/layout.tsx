import { redirect }    from 'next/navigation'
import { getAdminSession } from '@/lib/auth/session'
import { AdminNav }    from '@/components/admin/AdminNav'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getAdminSession()

  // Si no hay sesión, el middleware ya redirige — esto es una segunda capa de seguridad
  if (!session.isLoggedIn) {
    redirect('/admin/login')
  }

  return (
    <div className="flex min-h-screen bg-[#faf8fd]">
      <AdminNav />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
