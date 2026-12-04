import { NextRequest }     from 'next/server'
import { z }              from 'zod'
import { prisma }         from '@/infrastructure/database/prisma-client'
import { ok, handleError } from '@/app/api/_lib/api-response'

// Claves válidas y sus valores por defecto
const CONFIG_DEFAULTS: Record<string, string> = {
  preparation_days:            '12',
  embroidery_max_chars:        '15',
  first_purchase_discount_pct: '10',
  free_shipping_threshold:     '150000',
}

const updateConfigSchema = z.record(
  z.string(),
  z.string(),
)

export async function GET() {
  try {
    const rows   = await prisma.appConfig.findMany()
    const config: Record<string, string> = { ...CONFIG_DEFAULTS }
    for (const row of rows) {
      config[row.key] = row.value
    }
    return ok(config)
  } catch (e) {
    return handleError(e)
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body  = await request.json()
    const input = updateConfigSchema.parse(body)

    // Upsert cada clave que esté en CONFIG_DEFAULTS
    const updates = Object.entries(input)
      .filter(([key]) => key in CONFIG_DEFAULTS)
      .map(([key, value]) =>
        prisma.appConfig.upsert({
          where:  { key },
          update: { value },
          create: { key, value },
        })
      )

    await Promise.all(updates)

    return ok({ updated: updates.length })
  } catch (e) {
    return handleError(e)
  }
}
