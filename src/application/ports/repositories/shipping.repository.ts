import { ShippingRate } from '@prisma/client'

export interface IShippingRepository {
  findAll(): Promise<ShippingRate[]>
  findByCity(department: string, city: string): Promise<ShippingRate | null>
  upsert(department: string, city: string, cost: number, deliveryDays: number): Promise<ShippingRate>
  deleteByCity(department: string, city: string): Promise<void>
}
