import Link        from 'next/link'
import { prisma }  from '@/infrastructure/database/prisma-client'
import { Category, Audience } from '@prisma/client'

// Lee de la base de datos en cada request (no se puede prerenderizar en build)
export const dynamic = 'force-dynamic'

const CATEGORY_META: Record<Category, { label: string; plural: string; desc: string; svg: React.ReactNode }> = {
  TOALLA: {
    label:  'Toalla',
    plural: 'Toallas',
    desc:   'Suaves y absorbentes, bordadas a mano',
    svg: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        {/* toalla con bordado floral al centro */}
        <rect x="6" y="4" width="20" height="24" rx="3" fill="#c4b0e0"/>
        <rect x="6" y="4" width="20" height="4.5" rx="2" fill="#b89fd4"/>
        <rect x="6" y="23.5" width="20" height="4.5" rx="2" fill="#b89fd4"/>
        {/* flor bordada */}
        <circle cx="16" cy="15" r="2.5" fill="#7c6aad" opacity="0.7"/>
        <circle cx="16" cy="10" r="1.5" fill="#7c6aad" opacity="0.35"/>
        <circle cx="16" cy="20" r="1.5" fill="#7c6aad" opacity="0.35"/>
        <circle cx="11" cy="15" r="1.5" fill="#7c6aad" opacity="0.35"/>
        <circle cx="21" cy="15" r="1.5" fill="#7c6aad" opacity="0.35"/>
      </svg>
    ),
  },
  ALMOHADA: {
    label:  'Set Toallas',
    plural: 'Set Toallas',
    desc:   'Para que tu bebé duerma tranquilo',
    svg: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        {/* 3 toallas verticales de distintas alturas */}
        <rect x="2"  y="10" width="8" height="17" rx="2.5" fill="#ddd5f0"/>
        <rect x="12" y="6"  width="8" height="21" rx="2.5" fill="#c4b0e0"/>
        <rect x="22" y="10" width="8" height="17" rx="2.5" fill="#b89fd4"/>
        <rect x="12" y="9"  width="8" height="2"  rx="1"   fill="#7c6aad" opacity="0.4"/>
        <rect x="12" y="23" width="8" height="2"  rx="1"   fill="#7c6aad" opacity="0.4"/>
      </svg>
    ),
  },
  SABANA: {
    label:  'Set Sábanas',
    plural: 'Set Sábanas',
    desc:   '',
    svg: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        {/* capas de sábanas escalonadas */}
        <rect x="9"  y="5"  width="20" height="20" rx="3" fill="#ede8f8"/>
        <rect x="5"  y="9"  width="20" height="17" rx="3" fill="#ddd5f0"/>
        <rect x="2"  y="13" width="20" height="14" rx="3" fill="#c4b0e0"/>
        {/* doblez */}
        <path d="M2 17 Q12 15 22 17" fill="#b89fd4"/>
        {/* estrella bordado */}
        <circle cx="11" cy="22" r="1.5" fill="#7c6aad" opacity="0.5"/>
      </svg>
    ),
  },
}

function formatCOP(n: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)
}

const AUDIENCE_LABELS: Record<Audience, string> = {
  BEBE:   'Niños',
  ADULTO: 'Adultos',
  TODOS:  'Todos',
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; audience?: string }>
}) {
  const params   = await searchParams
  const category = params.category as Category | undefined
  const audience = params.audience as Audience | undefined

  const productos = await prisma.product.findMany({
    where: {
      isVisible: true,
      ...(category && { category }),
      ...(audience && { audience }),
    },
    include: {
      variants:     true,
      galleryItems: { where: { isVisible: true }, orderBy: { createdAt: 'asc' }, take: 1 },
    },
    orderBy: { createdAt: 'desc' },
  })

  const categoriaActiva  = category ? CATEGORY_META[category] : null

  // Construye href preservando el otro filtro activo
  function audienceHref(aud?: Audience) {
    const p = new URLSearchParams()
    if (category) p.set('category', category)
    if (aud)      p.set('audience', aud)
    return `/?${p.toString()}`
  }
  function categoryHref(cat?: Category) {
    const p = new URLSearchParams()
    if (cat)      p.set('category', cat)
    if (audience) p.set('audience', audience)
    return cat ? `/?${p.toString()}` : audience ? `/?audience=${audience}` : '/'
  }

  return (
    <>
      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      {!category ? (
        <section className="relative overflow-hidden bg-gradient-to-br from-[#ece6f8] via-[#f4f0fb] to-[#faf8fd] py-20 px-4">
          {/* Círculos decorativos */}
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-[#ddd5f0] opacity-30 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-56 h-56 rounded-full bg-[#c4b0e0] opacity-20 blur-2xl pointer-events-none" />

          <div className="relative max-w-5xl mx-auto text-center">
<span className="inline-block text-xs tracking-[0.35em] text-[#b89fd4] uppercase mb-5 border border-[#ddd5f0] rounded-full px-4 py-1.5 bg-white/60">
              Hecho a mano en Colombia
            </span>
            <h1 className="text-4xl sm:text-6xl font-bold text-[#4a3570] mb-5 leading-tight tracking-tight">
              Textiles bordados<br className="hidden sm:block" />
              <span className="text-[#7c6aad]"> para toda la familia</span>
            </h1>
            <p className="text-[#7c6aad] max-w-md mx-auto mb-10 leading-relaxed text-lg">
              Toallas, cojines y sábanas con bordado personalizado. Cada pieza, única e irrepetible.
            </p>

            {/* Categorías como tiles */}
            <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto mb-10">
              {(Object.entries(CATEGORY_META) as [Category, typeof CATEGORY_META[Category]][]).map(([key, meta]) => (
                <Link
                  key={key}
                  href={`/?category=${key}`}
                  className="group bg-white/80 hover:bg-white border border-[#ede8f8] hover:border-[#b89fd4] rounded-2xl p-4 text-center transition-all hover:shadow-md hover:-translate-y-0.5"
                >
                  <div className="flex justify-center mb-2">{meta.svg}</div>
                  <p className="text-xs font-semibold text-[#4a3570]">{meta.plural}</p>
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-6 text-sm text-[#9080c0]">
              {['Bordado personalizado', 'Envío a toda Colombia'].map((t) => (
                <span key={t} className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-[#b89fd4] inline-block" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </section>
      ) : (
        /* Header de categoría activa */
        <section className="bg-gradient-to-r from-[#f0ecf8] to-[#faf8fd] border-b border-[#ede8f8] py-8 px-4">
          <div className="max-w-5xl mx-auto flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl border border-[#ddd5f0] flex items-center justify-center shadow-sm">
              {categoriaActiva?.svg}
            </div>
            <div>
              <p className="text-xs text-[#b89fd4] mb-0.5">
                <Link href="/" className="hover:text-[#7c6aad] transition-colors">Inicio</Link>
                {' / '}
              </p>
              <h1 className="text-2xl font-bold text-[#4a3570]">{categoriaActiva?.plural}</h1>
              <p className="text-sm text-[#7c6aad]">{categoriaActiva?.desc}</p>
            </div>
          </div>
        </section>
      )}

      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* ── Filtro audiencia y grilla (solo cuando hay categoría) ─────── */}
        {category && <div className="flex flex-wrap gap-2 mb-8 items-center">
          <span className="text-xs text-[#b89fd4] mr-1">Para:</span>
          {((['ALMOHADA', 'SABANA'] as Category[]).includes(category as Category)
            ? [undefined, 'BEBE'] as (Audience | undefined)[]
            : [undefined, 'BEBE', 'ADULTO'] as (Audience | undefined)[]
          ).map((aud) => (
            <Link
              key={aud ?? 'todos'}
              href={audienceHref(aud)}
              className={`px-4 py-1.5 rounded-full text-sm border transition-all ${
                audience === aud || (!audience && !aud)
                  ? 'bg-[#4a3570] text-white border-[#4a3570] shadow-sm'
                  : 'border-[#ddd5f0] text-[#7c6aad] hover:border-[#b89fd4] hover:text-[#4a3570] bg-white'
              }`}
            >
              {aud ? AUDIENCE_LABELS[aud] : 'Todos'}
            </Link>
          ))}
          <span className="ml-auto text-xs text-[#b89fd4]">
            {productos.length} {productos.length === 1 ? 'producto' : 'productos'}
          </span>
        </div>}

        {/* ── Grilla ──────────────────────────────────────────────────────── */}
        {category && (productos.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-[#f0ecf8] rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl opacity-40">{categoriaActiva?.svg}</span>
            </div>
            <p className="text-[#7c6aad] mb-2">No hay productos en esta categoría.</p>
            <Link href="/" className="text-sm text-[#4a3570] underline underline-offset-4">Ver todos</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {productos.map((producto) => {
              const precios     = producto.variants.map((v) => v.price)
              const precioDesde = precios.length > 0 ? Math.min(...precios) : null
              const imgUrl      = producto.galleryItems[0]?.imageUrl ?? null

              return (
                <Link key={producto.id} href={`/productos/${producto.id}`} className="group">
                  <article className="bg-white rounded-2xl overflow-hidden border border-[#f0ecf8] hover:border-[#ddd5f0] hover:shadow-xl transition-all duration-300 hover:-translate-y-1">

                    {/* Imagen */}
                    <div className="relative aspect-[4/3] bg-[#f4f1fb] overflow-hidden">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={producto.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="opacity-20 scale-150">{CATEGORY_META[producto.category].svg}</div>
                        </div>
                      )}
                      {/* Badge categoría */}
                      <span className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-sm text-[#7c6aad] text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full border border-[#ede8f8]">
                        {CATEGORY_META[producto.category].label}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="p-4">
                      <p className="font-semibold text-[#4a3570] text-sm leading-snug mb-1 group-hover:text-[#6b4fa0] transition-colors">
                        {producto.name}
                      </p>

                      <div className="flex items-center justify-between mt-3">
                        {precioDesde ? (
                          <div>
                            <p className="text-[10px] text-[#b89fd4] leading-none mb-0.5">Desde</p>
                            <p className="text-base font-bold text-[#4a3570]">{formatCOP(precioDesde)}</p>
                          </div>
                        ) : (
                          <p className="text-xs text-[#b89fd4]">Sin precio</p>
                        )}
                        <span className="text-xs bg-[#f0ecf8] group-hover:bg-[#4a3570] group-hover:text-white text-[#7c6aad] px-3 py-1.5 rounded-full transition-all">
                          Ver
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              )
            })}
          </div>
        ))}

      </div>
    </>
  )
}
