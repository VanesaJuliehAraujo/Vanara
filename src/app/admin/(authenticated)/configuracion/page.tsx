import { prisma }             from '@/infrastructure/database/prisma-client'
import { ConfigForm }         from './ConfigForm'

const CONFIG_DEFAULTS: Record<string, string> = {
  preparation_days:            '12',
  embroidery_max_chars:        '15',
  first_purchase_discount_pct: '10',
  free_shipping_threshold:     '150000',
}

const CONFIG_LABELS: Record<string, { label: string; description: string; suffix: string }> = {
  preparation_days: {
    label:       'Días de producción',
    description: 'Días que tarda bordar y preparar un pedido antes de enviarlo',
    suffix:      'días',
  },
  embroidery_max_chars: {
    label:       'Máx. caracteres bordado',
    description: 'Longitud máxima del nombre del bebé en el bordado',
    suffix:      'caracteres',
  },
  first_purchase_discount_pct: {
    label:       'Descuento primera compra',
    description: 'Porcentaje de descuento para clientes que compran por primera vez',
    suffix:      '%',
  },
  free_shipping_threshold: {
    label:       'Umbral envío gratis',
    description: 'Monto mínimo de compra (en COP) para obtener envío gratis',
    suffix:      'COP',
  },
}

export default async function ConfiguracionPage() {
  const rows = await prisma.appConfig.findMany()

  const config: Record<string, string> = { ...CONFIG_DEFAULTS }
  for (const row of rows) {
    config[row.key] = row.value
  }

  return (
    <div className="p-8 max-w-2xl">
      <h2 className="text-2xl font-bold text-[#4a3570] mb-2">Configuración</h2>
      <p className="text-sm text-[#7c6aad] mb-6">
        Parámetros del negocio. Los cambios se aplican inmediatamente a pedidos nuevos.
      </p>

      <ConfigForm config={config} labels={CONFIG_LABELS} />
    </div>
  )
}
