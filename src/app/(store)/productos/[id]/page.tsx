import { notFound }       from 'next/navigation'
import { prisma }         from '@/infrastructure/database/prisma-client'
import { AddToCart }      from './AddToCart'
import { ProductGallery } from './ProductGallery'

const CATEGORY_LABEL: Record<string, string> = {
  TOALLA: 'Toallas', ALMOHADA: 'Set Toallas', SABANA: 'Set Sábanas',
}

export default async function ProductoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const producto = await prisma.product.findUnique({
    where:   { id, isVisible: true },
    include: {
      variants:     true,
      galleryItems: { where: { isVisible: true }, orderBy: { createdAt: 'asc' } },
    },
  })

  if (!producto) notFound()

  const variantesData = producto.variants.map((v) => ({
    id: v.id, size: v.size, color: v.color, price: Number(v.price),
  }))

  const imagenes = producto.galleryItems.map((g) => g.imageUrl)
  const precioMin = producto.variants.length > 0
    ? Math.min(...producto.variants.map((v) => v.price))
    : null
  const preparationDays = producto.category === 'TOALLA' ? 12 : 15

  return (
    <>
      {/* Breadcrumb */}
      <div className="border-b border-[#ede8f8] bg-white">
        <nav className="max-w-5xl mx-auto px-4 py-3 text-xs text-[#b89fd4] flex items-center gap-1.5">
          <a href="/" className="hover:text-[#7c6aad] transition-colors">Inicio</a>
          <span>/</span>
          <a href={`/?category=${producto.category}`} className="hover:text-[#7c6aad] transition-colors">
            {CATEGORY_LABEL[producto.category]}
          </a>
          <span>/</span>
          <span className="text-[#7c6aad] truncate">{producto.name}</span>
        </nav>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14">

          {/* ── Columna izquierda: imagen(es) ── */}
          <div className="space-y-3">
            <ProductGallery imagenes={imagenes} productName={producto.name} />

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              {[
                { icon: '✦', text: 'Bordado a mano' },
                { icon: '✦', text: 'Envío Colombia' },
              ].map(({ icon, text }) => (
                <div key={text} className="bg-[#f4f1fb] rounded-xl p-3 text-center">
                  <p className="text-[#b89fd4] text-xs mb-0.5">{icon}</p>
                  <p className="text-[10px] text-[#7c6aad] font-medium leading-tight">{text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Columna derecha: info + formulario ── */}
          <div>
            <span className="inline-block text-[10px] tracking-[0.25em] uppercase text-[#b89fd4] border border-[#ddd5f0] rounded-full px-3 py-1 mb-4">
              {CATEGORY_LABEL[producto.category]}
            </span>

            <h1 className="text-3xl font-bold text-[#4a3570] mb-2 leading-tight">
              {producto.name}
            </h1>

            {precioMin && (
              <p className="text-2xl font-bold text-[#6b4fa0] mb-4">
                Desde {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(precioMin)}
              </p>
            )}

            <p className="text-sm text-[#7c6aad] leading-relaxed mb-5">{producto.description}</p>

            {/* Material + Medidas */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#7c6aad] mb-6 pb-6 border-b border-[#f0ecf8]">
              <span className="bg-[#f0ecf8] rounded-full px-3 py-1 font-medium text-[#4a3570]">
                {producto.material}
              </span>
              {producto.measurements && (
                <>
                  <span className="text-[#b89fd4]">·</span>
                  <span className="bg-[#f0ecf8] rounded-full px-3 py-1 font-medium text-[#4a3570]">
                    {producto.measurements}
                  </span>
                </>
              )}
              <span className="text-[#b89fd4]">·</span>
              <span>{preparationDays} días de producción</span>
            </div>

            {/* Formulario */}
            <AddToCart
              productId={producto.id}
              productName={producto.name}
              variants={variantesData}
              preparationDays={preparationDays}
              category={producto.category}
            />

            {/* Aviso devoluciones */}
            <div className="mt-6 flex gap-2 text-xs text-[#9080c0] bg-[#faf8fd] border border-[#ede8f8] rounded-xl p-4">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 mt-0.5 text-[#b89fd4]">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
              </svg>
              <span>
                Producto personalizado: una vez iniciado el bordado no tiene cambio ni devolución.
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
