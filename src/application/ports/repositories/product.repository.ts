import { Category, Product, ProductVariant } from '@prisma/client'

// Tipo que incluye el producto con sus variantes (lo más común de usar)
export type ProductWithVariants = Product & {
  variants: ProductVariant[]
}

// Filtros opcionales para listar productos
export type ProductFilters = {
  category?: Category
  size?: string
  color?: string
  minPrice?: number
  maxPrice?: number
  isVisible?: boolean
}

// Opciones de ordenamiento
export type ProductSortBy = 'price_asc' | 'price_desc' | 'newest'

// ─── Puerto (contrato) ────────────────────────────────────────────────────────
// Esta interfaz define QUÉ operaciones existen.
// La capa de dominio y casos de uso solo conocen esta interfaz,
// nunca saben si por debajo hay Prisma, MongoDB u otra cosa.

export interface IProductRepository {
  findAll(filters?: ProductFilters, sortBy?: ProductSortBy): Promise<ProductWithVariants[]>
  findById(id: string): Promise<ProductWithVariants | null>
  findByCategory(category: Category): Promise<ProductWithVariants[]>
  search(query: string): Promise<ProductWithVariants[]>
  create(data: CreateProductData): Promise<ProductWithVariants>
  update(id: string, data: UpdateProductData): Promise<ProductWithVariants>
  toggleVisibility(id: string, isVisible: boolean): Promise<Product>
}

export type CreateProductData = {
  name: string
  description: string
  material: string
  category: Category
  variants: {
    size: string
    color: string
    price: number
    stock: number
  }[]
}

export type UpdateProductData = Partial<Omit<CreateProductData, 'variants'>>
