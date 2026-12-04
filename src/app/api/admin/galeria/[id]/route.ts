import { prisma }         from '@/infrastructure/database/prisma-client'
import { ok, handleError } from '@/app/api/_lib/api-response'
import { storageService } from '@/app/api/_lib/container'

// Alterna isVisible (mostrar / ocultar en la galería pública)
export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params

    const item = await prisma.galleryItem.findUnique({ where: { id } })
    if (!item) throw new Error('Elemento de galería no encontrado')

    const updated = await prisma.galleryItem.update({
      where: { id },
      data:  { isVisible: !item.isVisible },
    })

    return ok({ item: updated })
  } catch (e) {
    return handleError(e)
  }
}

// Borra la imagen de Cloudinary y el registro de la base de datos
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params

    const item = await prisma.galleryItem.findUnique({ where: { id } })
    if (!item) throw new Error('Elemento de galería no encontrado')

    await storageService.delete(item.imagePublicId)
    await prisma.galleryItem.delete({ where: { id } })

    return ok({ deleted: true })
  } catch (e) {
    return handleError(e)
  }
}
