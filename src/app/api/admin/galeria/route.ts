import { NextRequest }     from 'next/server'
import { prisma }         from '@/infrastructure/database/prisma-client'
import { ok, created, handleError } from '@/app/api/_lib/api-response'
import { storageService } from '@/app/api/_lib/container'
import { EmbroideryType } from '@prisma/client'

export async function GET() {
  try {
    const items = await prisma.galleryItem.findMany({
      include:  { product: { select: { name: true } } },
      orderBy:  { createdAt: 'desc' },
    })
    return ok(items)
  } catch (e) {
    return handleError(e)
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData       = await request.formData()
    const file           = formData.get('file') as File | null
    const embroideryType = formData.get('embroideryType') as EmbroideryType | null
    const productId      = formData.get('productId') as string | null

    if (!file) throw new Error('No se envió ninguna imagen')
    if (!embroideryType || !Object.values(EmbroideryType).includes(embroideryType)) {
      throw new Error('El tipo de bordado es obligatorio')
    }

    // Validar tipo de archivo (solo imágenes)
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Solo se permiten imágenes JPG, PNG o WebP')
    }

    // Validar tamaño (máx. 10 MB)
    const MAX_SIZE = 10 * 1024 * 1024
    if (file.size > MAX_SIZE) {
      throw new Error('La imagen no puede superar 10 MB')
    }

    // Generar un nombre de archivo único a partir del timestamp
    const filename    = `gallery_${Date.now()}`
    const arrayBuffer = await file.arrayBuffer()
    const buffer      = Buffer.from(arrayBuffer)

    const result = await storageService.upload(buffer, 'galeria', filename)

    const item = await prisma.galleryItem.create({
      data: {
        imageUrl:      result.url,
        imagePublicId: result.publicId,
        embroideryType,
        ...(productId ? { productId } : {}),
      },
    })

    return created({ item })
  } catch (e) {
    return handleError(e)
  }
}
