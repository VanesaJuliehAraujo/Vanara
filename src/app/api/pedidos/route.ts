import { NextRequest }          from 'next/server'
import { z }                    from 'zod'
import { EmbroideryType }       from '@prisma/client'
import { created, handleError } from '../_lib/api-response'
import { createOrderUseCase }   from '../_lib/container'

// Validación del body completo del pedido
const createOrderSchema = z.object({
  customerName:     z.string().min(2).max(100),
  customerEmail:    z.string().email('El correo no es válido').max(254),
  customerPhone:    z.string().min(7).max(15),
  customerIdNumber: z.string().min(5).max(20),

  department: z.string().min(1).max(100),
  city:       z.string().min(1).max(100),
  address:    z.string().min(5).max(300),

  items: z.array(
    z.object({
      productId:      z.string().cuid('ID de producto inválido'),
      variantId:      z.string().cuid('ID de variante inválido'),
      quantity:       z.number().int().min(1).max(20),
      embroideryType: z.nativeEnum(EmbroideryType),
      embroideryText:  z.string().max(15).optional(),
      embroideryColor: z.string().max(50).optional(),
      designId:        z.string().cuid().optional(),
    })
  ).min(1).max(10),
})

export async function POST(request: NextRequest) {
  try {
    const body  = await request.json()
    const input = createOrderSchema.parse(body)

    const order = await createOrderUseCase.execute(input)

    return created(order)
  } catch (error) {
    return handleError(error)
  }
}
