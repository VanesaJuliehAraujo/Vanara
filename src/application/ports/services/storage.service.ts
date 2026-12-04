// ─── Puerto de almacenamiento ─────────────────────────────────────────────────
// Define QUÉ operaciones de almacenamiento existen.
// Hoy lo implementa Cloudinary. Si cambias de servicio, solo cambias el adaptador.

export type UploadResult = {
  url:      string   // URL pública de la imagen (para mostrar en la tienda)
  publicId: string   // ID interno en Cloudinary (para borrarla después)
  width:    number
  height:   number
}

export type UploadFolder = 'productos' | 'galeria'

export interface IStorageService {
  upload(file: Buffer, folder: UploadFolder, filename: string): Promise<UploadResult>
  delete(publicId: string): Promise<void>
  getOptimizedUrl(publicId: string, width?: number): string
}
