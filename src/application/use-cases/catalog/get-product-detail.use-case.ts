import { IProductRepository, ProductWithVariants } from '@/application/ports/repositories/product.repository'
import { IShippingRepository } from '@/application/ports/repositories/shipping.repository'
import { Category, BabySize } from '@prisma/client'

export type GetProductDetailInput = {
  productId:   string
  city?:       string   // opcional: si se envía, calcula la fecha estimada
  department?: string
}

export type ProductDetail = {
  id:          string
  name:        string
  description: string
  material:    string
  category:    Category
  variants: {
    id:    string
    size:  BabySize
    color: string
    price: number
    stock: number
    isAvailable: boolean
  }[]
  estimatedDelivery?: {
    preparationDays: number   // siempre 12 días
    shippingDays:    number   // según la ciudad
    totalDays:       number   // preparación + envío
    estimatedDate:   string   // fecha en texto: "15 de enero de 2025"
  }
}

export class GetProductDetailUseCase {
  constructor(
    private readonly productRepository:  IProductRepository,
    private readonly shippingRepository: IShippingRepository,
  ) {}

  async execute(input: GetProductDetailInput): Promise<ProductDetail> {
    const product = await this.productRepository.findById(input.productId)

    if (!product) {
      throw new Error(`Producto no encontrado: ${input.productId}`)
    }

    // Calcular fecha estimada solo si el cliente ya eligió ciudad
    let estimatedDelivery: ProductDetail['estimatedDelivery']

    if (input.city && input.department) {
      const rate = await this.shippingRepository.findByCity(input.department, input.city)

      if (rate) {
        const preparationDays = Number(process.env.EMBROIDERY_PREPARATION_DAYS ?? 12)
        const totalDays       = preparationDays + rate.deliveryDays
        const estimatedDate   = this.calculateDate(totalDays)

        estimatedDelivery = {
          preparationDays,
          shippingDays:  rate.deliveryDays,
          totalDays,
          estimatedDate,
        }
      }
    }

    return {
      id:          product.id,
      name:        product.name,
      description: product.description,
      material:    product.material,
      category:    product.category,
      variants:    product.variants.map((v) => ({
        id:          v.id,
        size:        v.size,
        color:       v.color,
        price:       v.price,
        stock:       v.stock,
        isAvailable: v.stock > 0,
      })),
      estimatedDelivery,
    }
  }

  // Calcula la fecha sumando días hábiles desde hoy
  private calculateDate(days: number): string {
    const date = new Date()
    date.setDate(date.getDate() + days)

    return date.toLocaleDateString('es-CO', {
      day:   'numeric',
      month: 'long',
      year:  'numeric',
    })
  }
}
