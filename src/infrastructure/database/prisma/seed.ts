/**
 * Seed — datos iniciales de Vanara
 *
 * Ejecutar con:  npx prisma db seed
 * O manualmente: npx tsx src/infrastructure/database/prisma/seed.ts
 *
 * El seed es IDEMPOTENTE: usa upsert para no duplicar datos si se corre varias veces.
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// ─── Tarifas de envío ────────────────────────────────────────────────────────
// cost:         precio en COP (entero)
// deliveryDays: días hábiles de tránsito una vez despachado el pedido

const shippingRates = [
  // ── Bogotá D.C. ──────────────────────────────────────────────────────────
  { department: 'Bogotá D.C.',       city: 'Bogotá',           cost:  9000, deliveryDays: 2 },

  // ── Cundinamarca ─────────────────────────────────────────────────────────
  { department: 'Cundinamarca',      city: 'Soacha',           cost:  9000, deliveryDays: 2 },
  { department: 'Cundinamarca',      city: 'Facatativá',       cost: 10000, deliveryDays: 2 },
  { department: 'Cundinamarca',      city: 'Zipaquirá',        cost: 10000, deliveryDays: 2 },
  { department: 'Cundinamarca',      city: 'Chía',             cost: 10000, deliveryDays: 2 },
  { department: 'Cundinamarca',      city: 'Mosquera',         cost: 10000, deliveryDays: 2 },
  { department: 'Cundinamarca',      city: 'Fusagasugá',       cost: 11000, deliveryDays: 3 },
  { department: 'Cundinamarca',      city: 'Girardot',         cost: 12000, deliveryDays: 3 },

  // ── Antioquia ─────────────────────────────────────────────────────────────
  { department: 'Antioquia',         city: 'Medellín',         cost: 12000, deliveryDays: 3 },
  { department: 'Antioquia',         city: 'Bello',            cost: 12000, deliveryDays: 3 },
  { department: 'Antioquia',         city: 'Itagüí',           cost: 12000, deliveryDays: 3 },
  { department: 'Antioquia',         city: 'Envigado',         cost: 12000, deliveryDays: 3 },
  { department: 'Antioquia',         city: 'Rionegro',         cost: 13000, deliveryDays: 3 },
  { department: 'Antioquia',         city: 'Apartadó',         cost: 18000, deliveryDays: 5 },

  // ── Valle del Cauca ───────────────────────────────────────────────────────
  { department: 'Valle del Cauca',   city: 'Cali',             cost: 13000, deliveryDays: 3 },
  { department: 'Valle del Cauca',   city: 'Buenaventura',     cost: 16000, deliveryDays: 4 },
  { department: 'Valle del Cauca',   city: 'Palmira',          cost: 13000, deliveryDays: 3 },
  { department: 'Valle del Cauca',   city: 'Tuluá',            cost: 14000, deliveryDays: 4 },
  { department: 'Valle del Cauca',   city: 'Buga',             cost: 14000, deliveryDays: 4 },

  // ── Atlántico ─────────────────────────────────────────────────────────────
  { department: 'Atlántico',         city: 'Barranquilla',     cost: 15000, deliveryDays: 4 },
  { department: 'Atlántico',         city: 'Soledad',          cost: 15000, deliveryDays: 4 },
  { department: 'Atlántico',         city: 'Malambo',          cost: 16000, deliveryDays: 4 },

  // ── Bolívar ───────────────────────────────────────────────────────────────
  { department: 'Bolívar',           city: 'Cartagena',        cost: 15000, deliveryDays: 4 },
  { department: 'Bolívar',           city: 'Magangué',         cost: 18000, deliveryDays: 5 },

  // ── Santander ─────────────────────────────────────────────────────────────
  { department: 'Santander',         city: 'Bucaramanga',      cost: 13000, deliveryDays: 3 },
  { department: 'Santander',         city: 'Floridablanca',    cost: 13000, deliveryDays: 3 },
  { department: 'Santander',         city: 'Girón',            cost: 13000, deliveryDays: 3 },
  { department: 'Santander',         city: 'Piedecuesta',      cost: 13000, deliveryDays: 3 },
  { department: 'Santander',         city: 'Barrancabermeja',  cost: 15000, deliveryDays: 4 },

  // ── Risaralda ─────────────────────────────────────────────────────────────
  { department: 'Risaralda',         city: 'Pereira',          cost: 13000, deliveryDays: 3 },
  { department: 'Risaralda',         city: 'Dosquebradas',     cost: 13000, deliveryDays: 3 },
  { department: 'Risaralda',         city: 'Santa Rosa de Cabal', cost: 14000, deliveryDays: 4 },

  // ── Caldas ────────────────────────────────────────────────────────────────
  { department: 'Caldas',            city: 'Manizales',        cost: 13000, deliveryDays: 3 },
  { department: 'Caldas',            city: 'La Dorada',        cost: 14000, deliveryDays: 4 },

  // ── Quindío ───────────────────────────────────────────────────────────────
  { department: 'Quindío',           city: 'Armenia',          cost: 13000, deliveryDays: 3 },
  { department: 'Quindío',           city: 'Montenegro',       cost: 14000, deliveryDays: 4 },

  // ── Tolima ────────────────────────────────────────────────────────────────
  { department: 'Tolima',            city: 'Ibagué',           cost: 11000, deliveryDays: 2 },
  { department: 'Tolima',            city: 'Espinal',          cost: 12000, deliveryDays: 3 },
  { department: 'Tolima',            city: 'Melgar',           cost: 12000, deliveryDays: 3 },

  // ── Boyacá ────────────────────────────────────────────────────────────────
  { department: 'Boyacá',            city: 'Tunja',            cost: 11000, deliveryDays: 2 },
  { department: 'Boyacá',            city: 'Duitama',          cost: 12000, deliveryDays: 3 },
  { department: 'Boyacá',            city: 'Sogamoso',         cost: 12000, deliveryDays: 3 },

  // ── Norte de Santander ────────────────────────────────────────────────────
  { department: 'Norte de Santander', city: 'Cúcuta',          cost: 15000, deliveryDays: 4 },
  { department: 'Norte de Santander', city: 'Ocaña',           cost: 17000, deliveryDays: 5 },

  // ── Magdalena ─────────────────────────────────────────────────────────────
  { department: 'Magdalena',         city: 'Santa Marta',      cost: 15000, deliveryDays: 4 },
  { department: 'Magdalena',         city: 'Ciénaga',          cost: 16000, deliveryDays: 5 },

  // ── Córdoba ───────────────────────────────────────────────────────────────
  { department: 'Córdoba',           city: 'Montería',         cost: 17000, deliveryDays: 5 },
  { department: 'Córdoba',           city: 'Cereté',           cost: 18000, deliveryDays: 5 },

  // ── Nariño ────────────────────────────────────────────────────────────────
  { department: 'Nariño',            city: 'Pasto',            cost: 18000, deliveryDays: 5 },
  { department: 'Nariño',            city: 'Ipiales',          cost: 20000, deliveryDays: 6 },
  { department: 'Nariño',            city: 'Tumaco',           cost: 22000, deliveryDays: 6 },

  // ── Cauca ─────────────────────────────────────────────────────────────────
  { department: 'Cauca',             city: 'Popayán',          cost: 15000, deliveryDays: 4 },
  { department: 'Cauca',             city: 'Santander de Quilichao', cost: 15000, deliveryDays: 4 },

  // ── Huila ─────────────────────────────────────────────────────────────────
  { department: 'Huila',             city: 'Neiva',            cost: 13000, deliveryDays: 3 },
  { department: 'Huila',             city: 'Pitalito',         cost: 15000, deliveryDays: 4 },
  { department: 'Huila',             city: 'Garzón',           cost: 15000, deliveryDays: 4 },

  // ── Meta ──────────────────────────────────────────────────────────────────
  { department: 'Meta',              city: 'Villavicencio',    cost: 13000, deliveryDays: 3 },
  { department: 'Meta',              city: 'Acacías',          cost: 14000, deliveryDays: 4 },

  // ── Cesar ─────────────────────────────────────────────────────────────────
  { department: 'Cesar',             city: 'Valledupar',       cost: 16000, deliveryDays: 5 },
  { department: 'Cesar',             city: 'Aguachica',        cost: 17000, deliveryDays: 5 },

  // ── Sucre ─────────────────────────────────────────────────────────────────
  { department: 'Sucre',             city: 'Sincelejo',        cost: 17000, deliveryDays: 5 },
  { department: 'Sucre',             city: 'Corozal',          cost: 18000, deliveryDays: 5 },

  // ── La Guajira ────────────────────────────────────────────────────────────
  { department: 'La Guajira',        city: 'Riohacha',         cost: 18000, deliveryDays: 5 },
  { department: 'La Guajira',        city: 'Maicao',           cost: 19000, deliveryDays: 6 },

  // ── Chocó ─────────────────────────────────────────────────────────────────
  { department: 'Chocó',             city: 'Quibdó',           cost: 20000, deliveryDays: 6 },

  // ── Arauca ────────────────────────────────────────────────────────────────
  { department: 'Arauca',            city: 'Arauca',           cost: 20000, deliveryDays: 6 },

  // ── Casanare ──────────────────────────────────────────────────────────────
  { department: 'Casanare',          city: 'Yopal',            cost: 16000, deliveryDays: 4 },
  { department: 'Casanare',          city: 'Aguazul',          cost: 17000, deliveryDays: 5 },

  // ── Putumayo ──────────────────────────────────────────────────────────────
  { department: 'Putumayo',          city: 'Mocoa',            cost: 22000, deliveryDays: 6 },

  // ── Amazonas ──────────────────────────────────────────────────────────────
  { department: 'Amazonas',          city: 'Leticia',          cost: 30000, deliveryDays: 8 },

  // ── Vichada ───────────────────────────────────────────────────────────────
  { department: 'Vichada',           city: 'Puerto Carreño',   cost: 30000, deliveryDays: 8 },

  // ── Guainía ───────────────────────────────────────────────────────────────
  { department: 'Guainía',           city: 'Inírida',          cost: 30000, deliveryDays: 8 },

  // ── Vaupés ────────────────────────────────────────────────────────────────
  { department: 'Vaupés',            city: 'Mitú',             cost: 30000, deliveryDays: 8 },
]

// ─── Configuración de la app ─────────────────────────────────────────────────

const appConfig = [
  { key: 'preparation_days',            value: '12'     }, // días de producción antes del envío
  { key: 'embroidery_max_chars',        value: '15'     }, // máx. caracteres del nombre
  { key: 'first_purchase_discount_pct', value: '10'     }, // 10% descuento primera compra
  { key: 'free_shipping_threshold',     value: '150000' }, // envío gratis sobre $150.000 COP
]

// ─── Producto de ejemplo ─────────────────────────────────────────────────────
// Permite ver la tienda funcionando desde el primer deploy

const sampleProduct = {
  name:        'Toalla de baño bordada para bebé',
  description: '90 * 80 cm',
  material:    'Microfibra',
  category:    'TOALLA' as const,
  isVisible:   true,
  variants: [
    { size: 'CUNA'   as const, color: 'Blanco',    price: 85000, stock: 10 },
    { size: 'CUNA'   as const, color: 'Crema',     price: 85000, stock: 8  },
    { size: 'CUNA'   as const, color: 'Rosado',    price: 85000, stock: 6  },
    { size: 'CUNA'   as const, color: 'Azul cielo',price: 85000, stock: 6  },
    { size: 'CAMITA' as const, color: 'Blanco',    price: 95000, stock: 8  },
    { size: 'CAMITA' as const, color: 'Crema',     price: 95000, stock: 6  },
    { size: 'CAMITA' as const, color: 'Rosado',    price: 95000, stock: 4  },
    { size: 'CAMITA' as const, color: 'Azul cielo',price: 95000, stock: 4  },
  ],
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🌱 Iniciando seed...')

  // ── Tarifas de envío ──────────────────────────────────────────────────────
  console.log(`  → Insertando ${shippingRates.length} tarifas de envío...`)
  for (const rate of shippingRates) {
    await prisma.shippingRate.upsert({
      where:  { department_city: { department: rate.department, city: rate.city } },
      update: { cost: rate.cost, deliveryDays: rate.deliveryDays },
      create: rate,
    })
  }

  // ── Configuración ─────────────────────────────────────────────────────────
  console.log('  → Insertando configuración inicial...')
  for (const config of appConfig) {
    await prisma.appConfig.upsert({
      where:  { key: config.key },
      update: {},           // no sobreescribir si ya existe (el admin pudo haberlo cambiado)
      create: config,
    })
  }

  // ── Producto de ejemplo (solo si no hay ninguno) ───────────────────────────
  const existingProducts = await prisma.product.count()
  if (existingProducts === 0) {
    console.log('  → Creando producto de ejemplo...')
    const { variants, ...productData } = sampleProduct
    const product = await prisma.product.create({ data: productData })
    for (const v of variants) {
      await prisma.productVariant.create({ data: { ...v, productId: product.id } })
    }
  } else {
    console.log('  → Productos existentes encontrados, omitiendo ejemplo.')
  }

  console.log('✅ Seed completado.')
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
