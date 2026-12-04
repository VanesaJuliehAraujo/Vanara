import { NextRequest }             from 'next/server'
import { z }                       from 'zod'
import { ok, handleError }         from '../../_lib/api-response'
import { getOrderStatusUseCase }   from '../../_lib/container'

const querySchema = z.object({
  orderNumber:   z.string().min(1, 'El número de pedido es obligatorio'),
  customerEmail: z.string().email('El correo no es válido'),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const input = querySchema.parse(Object.fromEntries(searchParams.entries()))

    const status = await getOrderStatusUseCase.execute(input)

    return ok(status)
  } catch (error) {
    return handleError(error)
  }
}
