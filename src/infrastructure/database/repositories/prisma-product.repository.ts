import { Category, Product, Prisma } from '@prisma/client'
import { prisma } from '../prisma-client'
import {
  IProductRepository,
  ProductFilters,
  ProductSortBy,
  ProductWithVariants,
  CreateProductData,
  UpdateProductData,
} from '@/application/ports/repositories/product.repository'

export class PrismaProductRepository implements IProductRepository {

  async findAll(filters?: ProductFilters, sortBy?: ProductSortBy): Promise<ProductWithVariants[]> {
    const products = await prisma.product.findMany({
      where: {
        isVisible: filters?.isVisible ?? true,
        ...(filters?.category && { category: filters.category }),
        ...(filters?.color && {
          variants: { some: { color: filters.color } },
        }),
        ...(filters?.size && {
          variants: { some: { size: filters.size as any } },
        }),
        ...(filters?.minPrice && {
          variants: { some: { price: { gte: filters.minPrice } } },
        }),
        ...(filters?.maxPrice && {
          variants: { some: { price: { lte: filters.maxPrice } } },
        }),
      },
      include: { variants: true },
      orderBy: { createdAt: 'desc' },
    })

    // Ordenar por precio mínimo de variantes en memoria
    if (sortBy === 'price_asc' || sortBy === 'price_desc') {
      return products.sort((a, b) => {
        const minA = Math.min(...a.variants.map((v) => v.price))
        const minB = Math.min(...b.variants.map((v) => v.price))
        return sortBy === 'price_asc' ? minA - minB : minB - minA
      })
    }

    return products
  }

  async findById(id: string): Promise<ProductWithVariants | null> {
    return prisma.product.findUnique({
      where: { id },
      include: { variants: true },
    })
  }

  async findByCategory(category: Category): Promise<ProductWithVariants[]> {
    return prisma.product.findMany({
      where: { category, isVisible: true },
      include: { variants: true },
      orderBy: { createdAt: 'desc' },
    })
  }

  async search(query: string): Promise<ProductWithVariants[]> {
    return prisma.product.findMany({
      where: {
        isVisible: true,
        OR: [
          { name:        { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { material:    { contains: query, mode: 'insensitive' } },
        ],
      },
      include: { variants: true },
    })
  }

  async create(data: CreateProductData): Promise<ProductWithVariants> {
    return prisma.product.create({
      data: {
        name:        data.name,
        description: data.description,
        material:    data.material,
        category:    data.category,
        variants: {
          create: data.variants.map((v) => ({
            size:  v.size as any,
            color: v.color,
            price: v.price,
            stock: v.stock,
          })),
        },
      },
      include: { variants: true },
    })
  }

  async update(id: string, data: UpdateProductData): Promise<ProductWithVariants> {
    return prisma.product.update({
      where: { id },
      data,
      include: { variants: true },
    })
  }

  async toggleVisibility(id: string, isVisible: boolean): Promise<Product> {
    return prisma.product.update({
      where: { id },
      data: { isVisible },
    })
  }
}
