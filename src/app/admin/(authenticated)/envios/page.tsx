import { prisma }        from '@/infrastructure/database/prisma-client'
import { EnviosClient } from './EnviosClient'

export default async function EnviosPage() {
  const rates = await prisma.shippingRate.findMany({
    orderBy: [{ department: 'asc' }, { city: 'asc' }],
  })

  return (
    <div className="p-8 max-w-4xl">
      <h2 className="text-2xl font-bold text-[#4a3570] mb-2">Tarifas de envío</h2>
      <p className="text-sm text-[#7c6aad] mb-6">
        {rates.length} municipios registrados. Haz clic en <strong>Editar</strong> para modificar el costo o los días de entrega de un municipio.
      </p>

      <EnviosClient rates={rates} />
    </div>
  )
}
