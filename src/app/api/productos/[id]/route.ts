import { NextRequest }               from 'next/server'
import { z }                         from 'zod'
import { ok, handleError }           from '../../_lib/api-response'
import { getProductDetailUseCase }   from '../../_lib/container'

const querySchema = z.object({
  city:       z.string().optional(),
  department: z.string().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id }  = await params
    const { searchParams } = request.nextUrl
    const query = querySchema.parse(Object.fromEntries(searchParams.entries()))

    const product = await getProductDetailUseCase.execute({
      productId:   id,
      city:        query.city,
      department:  query.department,
    })

    return ok(product)
  } catch (error) {
    return handleError(error)
  }
}
