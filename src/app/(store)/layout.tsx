import Link         from 'next/link'
import { CartIcon } from '@/components/store/CartIcon'

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#faf8fd] flex flex-col">

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-[#ede8f8] sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">

          <Link href="/" className="flex items-center shrink-0 text-2xl font-bold text-[#4a3570] tracking-tight">
            Vanara
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm">
            {[
              { href: '/?category=TOALLA',   label: 'Toallas' },
              { href: '/?category=ALMOHADA', label: 'Set Toallas' },
              { href: '/?category=SABANA',   label: 'Set Sábanas' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-1.5 rounded-lg text-[#7c6aad] hover:text-[#4a3570] hover:bg-[#f0ecf8] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/pedidos/seguimiento"
              className="hidden sm:flex items-center gap-1.5 text-xs text-[#7c6aad] hover:text-[#4a3570] transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              Mi pedido
            </Link>
            <CartIcon />
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#4a3570] text-[#c4b0e0] mt-auto">
        <div className="max-w-5xl mx-auto px-4 pt-10 pb-6 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <p className="font-bold text-white text-lg mb-2 tracking-tight">Vanara</p>
            <p className="text-xs leading-relaxed text-[#c4b0e0]">
              Textiles bordados para toda la familia, hechos con amor en Colombia.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white mb-3 text-sm">Ayuda</p>
            <ul className="space-y-2 text-xs">
              <li><Link href="/pedidos/seguimiento" className="hover:text-white transition-colors">Consultar mi pedido</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white mb-3 text-sm">Legal</p>
            <ul className="space-y-2 text-xs">
              <li><Link href="/terminos" className="hover:text-white transition-colors">Términos y condiciones</Link></li>
              <li><Link href="/privacidad" className="hover:text-white transition-colors">Política de privacidad</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#5a4080] text-center py-4 text-xs text-[#9070b8]">
          © {new Date().getFullYear()} Vanara · Hecho con amor en Colombia 🇨🇴
        </div>
      </footer>
    </div>
  )
}
