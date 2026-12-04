'use client'

import Link            from 'next/link'
import { useEffect, useState } from 'react'
import { useCartStore } from '@/lib/store/cart.store'

// Ícono del carrito que muestra la cantidad de ítems
export function CartIcon() {
  const totalItems  = useCartStore((s) => s.totalItems())
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <Link href="/checkout" className="relative flex items-center gap-2 text-[#4a3570] hover:text-[#b89fd4] transition-colors">
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 0 1-8 0"/>
      </svg>
      {mounted && totalItems > 0 && (
        <span className="absolute -top-2 -right-2 bg-[#b89fd4] text-[#4a3570] text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {totalItems > 9 ? '9+' : totalItems}
        </span>
      )}
    </Link>
  )
}
