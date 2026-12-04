import { NextResponse } from 'next/server'
import { ZodError }     from 'zod'

// ─── Formato estándar de respuesta ────────────────────────────────────────────
// Todas las rutas responden con esta misma estructura:
//   Éxito:  { success: true,  data: {...} }
//   Error:  { success: false, error: "mensaje" }

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function created<T>(data: T) {
  return ok(data, 201)
}

export function handleError(error: unknown) {
  // Error de validación de Zod → 400 Bad Request
  if (error instanceof ZodError) {
    const messages = error.issues.map((e) => `${e.path.join('.')}: ${e.message}`)
    return NextResponse.json(
      { success: false, error: 'Datos inválidos', details: messages },
      { status: 400 },
    )
  }

  // Error de negocio conocido (stock insuficiente, producto no encontrado, etc.)
  if (error instanceof Error) {
    const isNotFound = error.message.toLowerCase().includes('no encontrado')
    const isConflict = error.message.toLowerCase().includes('insuficiente') ||
                       error.message.toLowerCase().includes('estado final')

    if (isNotFound) return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    if (isConflict) return NextResponse.json({ success: false, error: error.message }, { status: 409 })

    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }

  // Error inesperado → 500
  console.error('Error inesperado:', error)
  return NextResponse.json(
    { success: false, error: 'Error interno del servidor' },
    { status: 500 },
  )
}
