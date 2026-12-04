import Link         from 'next/link'
import { prisma }   from '@/infrastructure/database/prisma-client'
import { Category }  from '@prisma/client'

const CATEGORY_LABELS: Record<Category, string> = {
  TOALLA:   'Toalla',
  ALMOHADA: 'Set Toallas',
  SABANA:   'Set Sábanas',
}

function formatCOP(amount: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount)
}

export default async function ProductosPage() {
  const productos = await prisma.product.findMany({
    include:  { variants: true },
    orderBy:  { createdAt: 'desc' },
  })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-[#4a3570]">Productos</h2>
        <Link
          href="/admin/productos/nuevo"
          className="bg-[#4a3570] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#5a4080] transition-colors"
        >
          + Nuevo producto
        </Link>
      </div>

      {productos.length === 0 ? (
        <div className="text-center py-16 text-[#7c6aad]">
          No hay productos aún. <Link href="/admin/productos/nuevo" className="underline">Crea el primero.</Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#faf8fd] border-b border-[#ddd5f0]">
              <tr>
                <th className="text-left px-4 py-3 text-[#7c6aad] font-medium">Nombre</th>
                <th className="text-left px-4 py-3 text-[#7c6aad] font-medium">Categoría</th>
                <th className="text-left px-4 py-3 text-[#7c6aad] font-medium">Variantes</th>
                <th className="text-right px-4 py-3 text-[#7c6aad] font-medium">Precio desde</th>
                <th className="text-center px-4 py-3 text-[#7c6aad] font-medium">Estado</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ecf8]">
              {productos.map((p) => {
                const minPrice = Math.min(...p.variants.map((v) => v.price))
                return (
                  <tr key={p.id} className="hover:bg-[#faf8fd] transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#4a3570]">{p.name}</p>
                      <p className="text-xs text-[#7c6aad]">{p.material}</p>
                    </td>
                    <td className="px-4 py-3 text-[#4a3570]">{CATEGORY_LABELS[p.category]}</td>
                    <td className="px-4 py-3 text-[#7c6aad]">
                      {p.variants.length} variante{p.variants.length !== 1 ? 's' : ''}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[#4a3570]">
                      {formatCOP(minPrice)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                        p.isVisible ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {p.isVisible ? 'Visible' : 'Oculto'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/productos/${p.id}`}
                        className="text-[#b89fd4] hover:text-[#4a3570] font-medium transition-colors"
                      >
                        Editar →
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
