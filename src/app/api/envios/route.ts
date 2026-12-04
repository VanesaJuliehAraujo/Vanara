import { prisma }   from '@/infrastructure/database/prisma-client'
import { ok, handleError } from '@/app/api/_lib/api-response'

export async function GET() {
  try {
    const rates = await prisma.shippingRate.findMany({
      orderBy: [{ department: 'asc' }, { city: 'asc' }],
    })

    return ok(rates.map((r) => ({
      department:   r.department,
      city:         r.city,
      cost:         r.cost,
      deliveryDays: r.deliveryDays,
    })))
  } catch (e) {
    return handleError(e)
  }
}
