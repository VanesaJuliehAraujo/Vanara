'use client'

import Link      from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

const navItems = [
  { href: '/admin/pedidos',       label: 'Pedidos',       icon: '📦' },
  { href: '/admin/productos',     label: 'Productos',     icon: '🧺' },
  { href: '/admin/galeria',       label: 'Galería',       icon: '🖼️' },
  { href: '/admin/envios',        label: 'Envíos',        icon: '🚚' },
  { href: '/admin/configuracion', label: 'Configuración', icon: '⚙️' },
]

export function AdminNav() {
  const pathname = usePathname()
  const router   = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <aside className="w-56 min-h-screen bg-[#4a3570] text-[#f2eefb] flex flex-col">
      {/* Logo */}
      <div className="px-6 py-8 border-b border-[#5a4080]">
        <h1 className="text-xl font-bold tracking-widest">VANARA</h1>
        <p className="text-xs text-[#b89fd4] mt-1">Panel admin</p>
      </div>

      {/* Navegación */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive
                  ? 'bg-[#b89fd4] text-[#4a3570] font-semibold'
                  : 'hover:bg-[#5a4080]'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Cerrar sesión */}
      <div className="px-3 py-4 border-t border-[#5a4080]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-[#5a4080] transition-colors text-[#b89fd4]"
        >
          <span>🚪</span>
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
