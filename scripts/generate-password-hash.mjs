// Ejecutar con: node scripts/generate-password-hash.mjs tu_contraseña
// Copia el hash resultante en ADMIN_PASSWORD_HASH del .env.local

import bcrypt from 'bcryptjs'

const password = process.argv[2]

if (!password) {
  console.error('Uso: node scripts/generate-password-hash.mjs <contraseña>')
  process.exit(1)
}

const hash = await bcrypt.hash(password, 12)
console.log('\nHash generado (cópialo en ADMIN_PASSWORD_HASH):')
console.log(hash)
