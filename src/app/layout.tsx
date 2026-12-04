import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Vanara — Textiles bordados para bebé',
  description: 'Toallas, almohadas y sábanas para bebé con bordado personalizado. Solo dibujo, solo nombre o combinado.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
