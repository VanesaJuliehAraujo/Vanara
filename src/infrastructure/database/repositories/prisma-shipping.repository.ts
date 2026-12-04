import { ShippingRate } from '@prisma/client'
import { prisma } from '../prisma-client'
import { IShippingRepository } from '@/application/ports/repositories/shipping.repository'

export class PrismaShippingRepository implements IShippingRepository {

  async findAll(): Promise<ShippingRate[]> {
    return prisma.shippingRate.findMany({
      orderBy: [{ department: 'asc' }, { city: 'asc' }],
    })
  }

  async findByCity(department: string, city: string): Promise<ShippingRate | null> {
    return prisma.shippingRate.findUnique({
      where: { department_city: { department, city } },
    })
  }

  // upsert = crea si no existe, actualiza si ya existe
  async upsert(department: string, city: string, cost: number, deliveryDays: number): Promise<ShippingRate> {
    return prisma.shippingRate.upsert({
      where:  { department_city: { department, city } },
      create: { department, city, cost, deliveryDays },
      update: { cost, deliveryDays },
    })
  }

  async deleteByCity(department: string, city: string): Promise<void> {
    await prisma.shippingRate.delete({
      where: { department_city: { department, city } },
    })
  }
}
