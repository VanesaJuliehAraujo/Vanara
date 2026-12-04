import { NextRequest }          from 'next/server'
import { z }                    from 'zod'
import { EmbroideryType }       from '@prisma/client'
import { created, handleError } from '../_lib/api-response'
import { createOrderUseCase }   from '../_lib/container'

// Validación del body completo del pedido
const createOrderSchema = z.object({
  customerName:     z.string().min(2,  'El nombre debe tener al menos 2 caracteres'),
  customerEmail:    z.string().email('El correo no es válido'),
  customerPhone:    z.string().min(7,  'El teléfono no es válido'),
  customerIdNumber: z.string().min(5,  'La cédula no es válida'),

  department: z.string().min(1, 'El departamento es obligatorio'),
  city:       z.string().min(1, 'La ciudad es obligatoria'),
  address:    z.string().min(5, 'La dirección debe tener al menos 5 caracteres'),

  items: z.array(
    z.object({
      productId:      z.string().cuid('ID de producto inválido'),
      variantId:      z.string().cuid('ID de variante inválido'),
      quantity:       z.number().int().positive('La cantidad debe ser mayor a 0'),
      embroideryType: z.nativeEnum(EmbroideryType),
      embroideryText:  z.string().max(15, 'El texto del bordado no puede superar 15 caracteres').optional(),
      embroideryColor: z.string().optional(),
      designId:        z.string().cuid().optional(),
    })
  ).min(1, 'El pedido debe tener al menos un producto'),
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
