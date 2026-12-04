'use client'

import { useState } from 'react'

type Props = {
  imagenes:    string[]
  productName: string
}

export function ProductGallery({ imagenes, productName }: Props) {
  const [selected, setSelected] = useState(0)

  if (imagenes.length === 0) {
    return (
      <div className="aspect-square bg-[#f4f1fb] rounded-2xl overflow-hidden border border-[#ede8f8] flex items-center justify-center">
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="opacity-15">
          <rect x="10" y="16" width="60" height="48" rx="8" fill="#7c6aad"/>
          <path d="M20 32h40M20 42h30M20 52h36" stroke="#4a3570" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Imagen principal */}
      <div className="aspect-square bg-[#f4f1fb] rounded-2xl overflow-hidden border border-[#ede8f8]">
        <img
          src={imagenes[selected]}
          alt={productName}
          className="w-full h-full object-cover transition-opacity duration-200"
        />
      </div>

      {/* Miniaturas clicables */}
      {imagenes.length > 1 && (
        <div className="flex gap-2">
          {imagenes.map((url, i) => (
            <button
              key={i}
              onClick={() => setSelected(i)}
              className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                selected === i
                  ? 'border-[#4a3570] shadow-sm'
                  : 'border-[#ddd5f0] opacity-60 hover:opacity-100'
              }`}
            >
              <img src={url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
