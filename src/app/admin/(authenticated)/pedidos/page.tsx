import Link           from 'next/link'
import { prisma }     from '@/infrastructure/database/prisma-client'
import { OrderStatus } from '@prisma/client'

// Colores de badge por estado
const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDIENTE:     'bg-yellow-100 text-yellow-800',
  PAGADO:        'bg-blue-100 text-blue-800',
  EN_PRODUCCION: 'bg-purple-100 text-purple-800',
  ENVIADO:       'bg-orange-100 text-orange-800',
  ENTREGADO:     'bg-green-100 text-green-800',
  CANCELADO:     'bg-red-100 text-red-800',
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDIENTE:     'Pendiente',
  PAGADO:        'Pagado',
  EN_PRODUCCION: 'En producción',
  ENVIADO:       'Enviado',
  ENTREGADO:     'Entregado',
  CANCELADO:     'Cancelado',
}

function formatCOP(amount: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount)
}

// searchParams viene de la URL: /admin/pedidos?status=PAGADO
export default async function PedidosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const params = await searchParams
  const statusFilter = params.status as OrderStatus | undefined

  const pedidos = await prisma.order.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-[#4a3570]">Pedidos</h2>
        <span className="text-sm text-[#7c6aad]">{pedidos.length} pedido{pedidos.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Filtros de estado */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Link
          href="/admin/pedidos"
          className={`px-3 py-1 rounded-full text-sm border transition-colors ${
            !statusFilter ? 'bg-[#4a3570] text-white border-[#4a3570]' : 'border-[#ddd5f0] text-[#7c6aad] hover:border-[#4a3570]'
          }`}
        >
          Todos
        </Link>
        {Object.entries(STATUS_LABELS).map(([status, label]) => (
          <Link
            key={status}
            href={`/admin/pedidos?status=${status}`}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              statusFilter === status ? 'bg-[#4a3570] text-white border-[#4a3570]' : 'border-[#ddd5f0] text-[#7c6aad] hover:border-[#4a3570]'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {/* Tabla de pedidos */}
      {pedidos.length === 0 ? (
        <div className="text-center py-16 text-[#7c6aad]">
          No hay pedidos{statusFilter ? ` en estado "${STATUS_LABELS[statusFilter]}"` : ''}.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#faf8fd] border-b border-[#ddd5f0]">
              <tr>
                <th className="text-left px-4 py-3 text-[#7c6aad] font-medium">Pedido</th>
                <th className="text-left px-4 py-3 text-[#7c6aad] font-medium">Cliente</th>
                <th className="text-left px-4 py-3 text-[#7c6aad] font-medium">Ciudad</th>
                <th className="text-right px-4 py-3 text-[#7c6aad] font-medium">Total</th>
                <th className="text-center px-4 py-3 text-[#7c6aad] font-medium">Estado</th>
                <th className="text-left px-4 py-3 text-[#7c6aad] font-medium">Fecha</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ecf8]">
              {pedidos.map((pedido) => (
                <tr key={pedido.id} className="hover:bg-[#faf8fd] transition-colors">
                  <td className="px-4 py-3 font-mono font-medium text-[#4a3570]">
                    {pedido.orderNumber}
                  </td>
                  <td className="px-4 py-3 text-[#4a3570]">
                    <div>{pedido.customerName}</div>
                    <div className="text-xs text-[#7c6aad]">{pedido.customerEmail}</div>
                  </td>
                  <td className="px-4 py-3 text-[#4a3570]">{pedido.city}</td>
                  <td className="px-4 py-3 text-right font-medium text-[#4a3570]">
                    {formatCOP(pedido.total)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[pedido.status]}`}>
                      {STATUS_LABELS[pedido.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#7c6aad] text-xs">
                    {new Date(pedido.createdAt).toLocaleDateString('es-CO')}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/pedidos/${pedido.id}`}
                      className="text-[#b89fd4] hover:text-[#4a3570] font-medium transition-colors"
                    >
                      Ver →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
