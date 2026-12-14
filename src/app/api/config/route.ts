import { prisma }     from '@/infrastructure/database/prisma-client'
import { ok }         from '../_lib/api-response'

const DEFAULTS: Record<string, string> = {
  free_shipping_threshold:     '280000',
  preparation_days:            '12',
  embroidery_max_chars:        '15',
}

export async function GET() {
  const rows = await prisma.appConfig.findMany()

  const config = { ...DEFAULTS }
  for (const row of rows) {
    config[row.key] = row.value
  }

  return ok(config)
}
