import Link           from 'next/link'
import { ProductForm } from '../ProductForm'

export default function NuevoProductoPage() {
  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/productos" className="text-[#7c6aad] hover:text-[#4a3570] text-sm">
          ← Productos
        </Link>
        <span className="text-[#ddd5f0]">/</span>
        <h2 className="text-2xl font-bold text-[#4a3570]">Nuevo producto</h2>
      </div>

      <ProductForm />
    </div>
  )
}
