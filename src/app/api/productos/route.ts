import { NextRequest }          from 'next/server'
import { z }                    from 'zod'
import { Category }             from '@prisma/client'
import { ok, handleError }      from '../_lib/api-response'
import { getProductsUseCase }   from '../_lib/container'
import { ProductSortBy }        from '@/application/ports/repositories/product.repository'

// Esquema de validación para los query params de la URL
// Ejemplo: /api/productos?category=SABANA&sortBy=price_asc
const querySchema = z.object({
  category: z.nativeEnum(Category).optional(),
  size:     z.string().optional(),
  color:    z.string().optional(),
  minPrice: z.coerce.number().positive().optional(),   // coerce convierte "5000" → 5000
  maxPrice: z.coerce.number().positive().optional(),
  sortBy:   z.enum(['price_asc', 'price_desc', 'newest']).optional(),
})

export async function GET(request: NextRequest) {
  try {
    // Extraemos los query params de la URL
    const { searchParams } = request.nextUrl
    const params = Object.fromEntries(searchParams.entries())

    // Validamos con Zod — si algo está mal, lanza un ZodError
    const input = querySchema.parse(params)

    const products = await getProductsUseCase.execute({
      ...input,
      sortBy: input.sortBy as ProductSortBy | undefined,
    })

    return ok(products)
  } catch (error) {
    return handleError(error)
  }
}
