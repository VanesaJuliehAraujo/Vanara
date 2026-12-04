#!/bin/bash
# Script de configuración inicial de la VPS
# Ejecutar UNA SOLA VEZ después de crear la VPS
# Uso: bash setup-vps.sh

set -e

echo "=== Vanara — Setup inicial VPS ==="

# ── 1. Docker ────────────────────────────────────────────────────────────────
if ! command -v docker &> /dev/null; then
  echo "Instalando Docker..."
  curl -fsSL https://get.docker.com | sh
  sudo usermod -aG docker "$USER"
  echo "Docker instalado. Puede ser necesario cerrar sesión y volver a conectarse."
fi

# ── 2. Directorio del proyecto ───────────────────────────────────────────────
sudo mkdir -p /opt/vanara
sudo chown "$USER:$USER" /opt/vanara

# ── 3. docker-compose.prod.yml en la VPS ────────────────────────────────────
# Copiar manualmente o pegar el contenido del archivo local:
# scp docker-compose.prod.yml usuario@vps:/opt/vanara/

# ── 4. Variables de entorno de producción ───────────────────────────────────
# Crear /opt/vanara/.env.production con los valores reales:
cat << 'EOF'
Crear el archivo /opt/vanara/.env.production con:

  NODE_ENV=production
  DATABASE_URL=postgresql://DB_USER:DB_PASSWORD@db:5432/DB_NAME

  DB_USER=vanara
  DB_PASSWORD=<contraseña segura>
  DB_NAME=vanara_db

  NEXT_PUBLIC_APP_URL=https://tudominio.com

  ADMIN_EMAIL=admin@tudominio.com
  ADMIN_PASSWORD_HASH=<hash generado con node scripts/generate-password-hash.mjs>
  IRON_SESSION_PASSWORD=<string aleatorio de 32+ caracteres>

  CLOUDINARY_CLOUD_NAME=<tu cloud>
  CLOUDINARY_API_KEY=<tu api key>
  CLOUDINARY_API_SECRET=<tu api secret>

  RESEND_API_KEY=re_<tu key>
  RESEND_FROM_EMAIL=pedidos@tudominio.com

  WOMPI_PUBLIC_KEY=pub_<tu key>
  WOMPI_PRIVATE_KEY=prv_<tu key>
  WOMPI_INTEGRITY_SECRET=<tu integrity secret>
  WOMPI_EVENTS_SECRET=<tu events secret>
  NEXT_PUBLIC_WOMPI_PUBLIC_KEY=pub_<tu key>

  NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD=150000
  NEXT_PUBLIC_EMBROIDERY_MAX_CHARS=15

EOF

echo ""
echo "=== Setup completado ==="
echo "Pasos siguientes:"
echo "  1. Crear /opt/vanara/.env.production con las variables de arriba"
echo "  2. Copiar docker-compose.prod.yml a /opt/vanara/"
echo "  3. Configurar Nginx: sudo cp nginx.conf /etc/nginx/sites-available/vanara"
echo "  4. Activar Nginx: sudo ln -s /etc/nginx/sites-available/vanara /etc/nginx/sites-enabled/"
echo "  5. Obtener SSL: sudo certbot --nginx -d tudominio.com"
echo "  6. Configurar variables en Bitbucket (ver abajo)"
echo ""
echo "Variables a configurar en Bitbucket (Repository settings > Pipelines > Variables):"
echo "  DOCKERHUB_USERNAME   — tu usuario de Docker Hub"
echo "  DOCKERHUB_PASSWORD   — token de Docker Hub (no la contraseña real)"
echo "  SSH_PRIVATE_KEY      — clave privada SSH para acceder a la VPS (secured)"
echo "  VPS_HOST             — IP o dominio de la VPS"
echo "  VPS_USER             — usuario SSH de la VPS (ej: ubuntu)"
echo "  NEXT_PUBLIC_APP_URL  — https://tudominio.com"
