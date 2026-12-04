import { v2 as cloudinary } from 'cloudinary'
import {
  IStorageService,
  UploadFolder,
  UploadResult,
} from '@/application/ports/services/storage.service'

// Configuración usando variables de entorno (nunca hardcodeado)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure:     true, // siempre HTTPS
})

export class CloudinaryAdapter implements IStorageService {

  async upload(file: Buffer, folder: UploadFolder, filename: string): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      // Cloudinary recibe el archivo como un stream.
      // upload_stream envía el Buffer directamente sin guardar en disco.
      const stream = cloudinary.uploader.upload_stream(
        {
          folder:         `vanara/${folder}`,   // ej: vanara/productos
          public_id:      filename,
          overwrite:      true,
          resource_type:  'image',
          transformation: [
            // Compresión automática al subir (HU-20, HU-28)
            { quality: 'auto', fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error('Error al subir imagen a Cloudinary'))
            return
          }

          resolve({
            url:      result.secure_url,
            publicId: result.public_id,
            width:    result.width,
            height:   result.height,
          })
        },
      )

      stream.end(file)
    })
  }

  async delete(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId)
  }

  // Genera una URL optimizada con el ancho deseado (para thumbnails, listados, etc.)
  // Cloudinary redimensiona la imagen al vuelo sin que tengamos que guardar copias
  getOptimizedUrl(publicId: string, width = 800): string {
    return cloudinary.url(publicId, {
      width,
      crop:         'fill',
      quality:      'auto',
      fetch_format: 'auto',
      secure:       true,
    })
  }
}
