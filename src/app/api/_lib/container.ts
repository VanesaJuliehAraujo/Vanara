// ─── Contenedor de dependencias ───────────────────────────────────────────────
// Este archivo instancia repositorios, servicios y casos de uso una sola vez.
// Las API Routes importan desde aquí en lugar de crear instancias nuevas
// en cada petición, lo que sería ineficiente.

import { PrismaProductRepository }  from '@/infrastructure/database/repositories/prisma-product.repository'
import { PrismaOrderRepository }    from '@/infrastructure/database/repositories/prisma-order.repository'
import { PrismaShippingRepository } from '@/infrastructure/database/repositories/prisma-shipping.repository'
import { CloudinaryAdapter }  from '@/infrastructure/storage/cloudinary.adapter'
import { ResendAdapter }      from '@/infrastructure/email/resend.adapter'
import { WompiAdapter }       from '@/infrastructure/payment/wompi.adapter'

import { GetProductsUseCase }       from '@/application/use-cases/catalog/get-products.use-case'
import { GetProductDetailUseCase }  from '@/application/use-cases/catalog/get-product-detail.use-case'
import { CreateOrderUseCase }       from '@/application/use-cases/order/create-order.use-case'
import { GetOrderStatusUseCase }    from '@/application/use-cases/order/get-order-status.use-case'
import { UpdateOrderStatusUseCase } from '@/application/use-cases/admin/update-order-status.use-case'
import { ConfirmPaymentUseCase }    from '@/application/use-cases/payment/confirm-payment.use-case'

// ── Repositorios ──────────────────────────────────────────────────────────────
const productRepository  = new PrismaProductRepository()
const orderRepository    = new PrismaOrderRepository()
const shippingRepository = new PrismaShippingRepository()

// ── Servicios externos ────────────────────────────────────────────────────────
export const storageService = new CloudinaryAdapter()
export const emailService   = new ResendAdapter()
export const paymentService = new WompiAdapter()

// ── Casos de uso ──────────────────────────────────────────────────────────────
export const getProductsUseCase = new GetProductsUseCase(productRepository)

export const getProductDetailUseCase = new GetProductDetailUseCase(
  productRepository,
  shippingRepository,
)

export const createOrderUseCase = new CreateOrderUseCase(
  orderRepository,
  productRepository,
  shippingRepository,
)

export const getOrderStatusUseCase    = new GetOrderStatusUseCase(orderRepository)
export const updateOrderStatusUseCase = new UpdateOrderStatusUseCase(orderRepository)

export const confirmPaymentUseCase = new ConfirmPaymentUseCase(
  orderRepository,
  emailService,
)
