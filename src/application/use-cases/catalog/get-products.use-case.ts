import {
  IProductRepository,
  ProductFilters,
  ProductSortBy,
  ProductWithVariants,
} from '@/application/ports/repositories/product.repository'
import { Category } from '@prisma/client'

// ─── Input ────────────────────────────────────────────────────────────────────
// Lo que el cliente manda al caso de uso (desde la URL o el formulario)

export type GetProductsInput = {
  category?: Category
  size?: string
  color?: string
  minPrice?: number
  maxPrice?: number
  sortBy?: ProductSortBy
}

// ─── Output ───────────────────────────────────────────────────────────────────
// Lo que el caso de uso devuelve al frontend

export type ProductSummary = {
  id: string
  name: string
  category: Category
  material: string
  minPrice: number      // precio más bajo entre todas las variantes
  maxPrice: number      // precio más alto entre todas las variantes
  isAvailable: boolean  // true si al menos una variante tiene stock > 0
  variants: {
    id: string
    size: string
    color: string
    price: number
    stock: number
  }[]
}

// ─── Caso de uso ──────────────────────────────────────────────────────────────

export class GetProductsUseCase {
  // El caso de uso recibe el repositorio por el constructor (inyección de dependencias).
  // Esto permite cambiarlo fácilmente en tests o si cambias de base de datos.
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(input: GetProductsInput): Promise<ProductSummary[]> {
    const products = await this.productRepository.findAll(
      {
        category: input.category,
        size:      input.size,
        color:     input.color,
        minPrice:  input.minPrice,
        maxPrice:  input.maxPrice,
        isVisible: true,
      },
      input.sortBy,
    )

    return products.map(this.toSummary)
  }

  // Transforma el producto de la BD al formato que necesita el frontend
  private toSummary(product: ProductWithVariants): ProductSummary {
    const prices = product.variants.map((v) => v.price)

    return {
      id:          product.id,
      name:        product.name,
      category:    product.category,
      material:    product.material,
      minPrice:    Math.min(...prices),
      maxPrice:    Math.max(...prices),
      isAvailable: product.variants.some((v) => v.stock > 0),
      variants:    product.variants.map((v) => ({
        id:    v.id,
        size:  v.size,
        color: v.color,
        price: v.price,
        stock: v.stock,
      })),
    }
  }
}
