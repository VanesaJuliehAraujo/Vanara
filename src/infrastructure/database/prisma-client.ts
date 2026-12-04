import { PrismaClient } from '@prisma/client'

// En desarrollo, Next.js recarga el módulo en cada cambio de archivo.
// Sin este truco, se crearían decenas de conexiones a la base de datos.
// La solución: guardamos el cliente en `globalThis` (variable que sobrevive
// a los recargas) y lo reutilizamos si ya existe.

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development'
      ? ['query', 'error', 'warn']  // en dev: muestra todas las queries en consola
      : ['error'],                   // en producción: solo errores
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
