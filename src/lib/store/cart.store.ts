import { create }    from 'zustand'
import { persist }   from 'zustand/middleware'
import { EmbroideryType } from '@prisma/client'

// Un ítem del carrito: producto + variante elegida + personalización del bordado
export type CartItem = {
  // Identificadores
  cartItemId:  string        // ID único dentro del carrito (productId + variantId + bordado)
  productId:   string
  variantId:   string

  // Info para mostrar en el carrito
  productName: string
  variantSize: string
  variantColor: string
  price:       number        // precio en COP

  // Bordado personalizado (HU-05)
  embroideryType:  EmbroideryType
  embroideryText?: string    // nombre del bebé
  embroideryColor?: string   // color del hilo
  designId?:        string   // ID del diseño (solo dibujo / combinado)
  designName?:      string   // nombre del diseño para mostrar
  sabanaColor?:     string   // color de la sábana (solo sets sábanas)

  quantity: number
}

type CartState = {
  items: CartItem[]

  // Acciones
  addItem:    (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (cartItemId: string) => void
  updateQty:  (cartItemId: string, quantity: number) => void
  clearCart:  () => void

  // Derivados (calculados)
  totalItems:  () => number
  subtotal:    () => number
}

export const useCartStore = create<CartState>()(
  // persist guarda el carrito en localStorage automáticamente
  persist(
    (set, get) => ({
      items: [],

      addItem: (newItem) => {
        set((state) => {
          const existing = state.items.find((i) => i.cartItemId === newItem.cartItemId)

          if (existing) {
            // Si el mismo ítem ya está en el carrito, aumentar cantidad
            return {
              items: state.items.map((i) =>
                i.cartItemId === newItem.cartItemId
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            }
          }

          // Nuevo ítem → agregarlo con quantity = 1
          return { items: [...state.items, { ...newItem, quantity: 1 }] }
        })
      },

      removeItem: (cartItemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.cartItemId !== cartItemId),
        }))
      },

      updateQty: (cartItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(cartItemId)
          return
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.cartItemId === cartItemId ? { ...i, quantity } : i
          ),
        }))
      },

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal:   () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    {
      name: 'vanara-cart', // nombre de la clave en localStorage
    }
  )
)
