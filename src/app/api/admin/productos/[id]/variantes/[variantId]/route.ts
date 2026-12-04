import { prisma }         from '@/infrastructure/database/prisma-client'
import { ok, handleError } from '@/app/api/_lib/api-response'

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; variantId: string }> },
) {
  try {
    const { variantId } = await params

    // Verificar que no tenga pedidos activos antes de borrar
    const usedInOrder = await prisma.orderItem.findFirst({
      where: { variantId },
    })
    if (usedInOrder) {
      throw new Error('Esta variante ya tiene pedidos asociados y no puede eliminarse')
    }

    await prisma.productVariant.delete({ where: { id: variantId } })

    return ok({ deleted: true })
  } catch (e) {
    return handleError(e)
  }
}
