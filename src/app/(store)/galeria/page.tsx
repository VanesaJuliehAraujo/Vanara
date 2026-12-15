import { prisma }       from '@/infrastructure/database/prisma-client'
import Image            from 'next/image'
import Link             from 'next/link'
import { EmbroideryType } from '@prisma/client'

// Lee de la base de datos en cada request (no se puede prerenderizar en build)
export const dynamic = 'force-dynamic'

const EMBROIDERY_LABELS: Record<EmbroideryType, string> = {
  SOLO_DIBUJO: 'Solo dibujo',
  SOLO_NOMBRE: 'Solo nombre',
  COMBINADO:   'Dibujo + nombre',
}

export default async function GaleriaPage() {
  const items = await prisma.galleryItem.findMany({
    where:   { isVisible: true },
    include: { product: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-[#f0ecf8] to-[#faf8fd] py-14 px-4 text-center border-b border-[#ede8f8]">
        <span className="inline-block text-xs tracking-[0.3em] text-[#b89fd4] uppercase border border-[#ddd5f0] rounded-full px-4 py-1.5 bg-white/60 mb-5">
          Trabajos realizados
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#4a3570] mb-3">Galería</h1>
        <p className="text-[#7c6aad] max-w-md mx-auto text-sm leading-relaxed">
          Piezas bordadas a mano con amor. Cada una única, creada especialmente para un bebé.
        </p>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-10">
        {items.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-[#f0ecf8] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#b89fd4" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                <path d="M21 15l-5-5L5 21"/>
              </svg>
            </div>
            <p className="text-[#4a3570] font-semibold mb-1">Galería vacía por ahora</p>
            <p className="text-sm text-[#7c6aad] mb-6">Pronto compartiremos nuestras creaciones aquí.</p>
            <Link href="/" className="inline-block bg-[#4a3570] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#5a4080] transition-colors">
              Ver productos
            </Link>
          </div>
        ) : (
          <div className="columns-2 sm:columns-3 gap-4 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="break-inside-avoid rounded-2xl overflow-hidden bg-[#f0ecf8] group relative border border-[#ede8f8]"
              >
                <Image
                  src={item.imageUrl}
                  alt={`${EMBROIDERY_LABELS[item.embroideryType]} — Vanara`}
                  width={600}
                  height={600}
                  className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 50vw, 33vw"
                />

                {/* Overlay al hacer hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2d1f4e]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <p className="text-white text-xs font-semibold leading-tight">
                    {EMBROIDERY_LABELS[item.embroideryType]}
                  </p>
                  {item.product && (
                    <Link
                      href={`/productos/${item.product.id}`}
                      className="text-[#c4b0e0] text-[10px] mt-0.5 hover:text-white transition-colors"
                    >
                      {item.product.name} →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CTA */}
        {items.length > 0 && (
          <div className="mt-14 text-center">
            <p className="text-[#7c6aad] text-sm mb-4">¿Te gustó lo que ves? Personaliza el tuyo.</p>
            <Link
              href="/"
              className="inline-block bg-[#4a3570] text-white px-8 py-3 rounded-xl font-semibold text-sm hover:bg-[#5a4080] transition-colors shadow-sm hover:shadow-md"
            >
              Ver productos
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
