-- Seed inicial de tarifas de envío por departamento y ciudad principal
-- Basado en envíos desde Palermo, Huila
-- Costos en COP. Editable desde el panel de administración.

INSERT INTO "ShippingRate" ("id", "department", "city", "cost", "deliveryDays")
VALUES

-- ── Huila (local) ────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Huila', 'Neiva',         6000, 2),
  (gen_random_uuid()::text, 'Huila', 'Juncal',        6000, 1),
  (gen_random_uuid()::text, 'Huila', 'Palermo',       20000, 2),
  (gen_random_uuid()::text, 'Huila', 'Pitalito',      20000, 2),
  (gen_random_uuid()::text, 'Huila', 'Garzón',        20000, 2),
  (gen_random_uuid()::text, 'Huila', 'La Plata',      20000, 2),

-- ── Bogotá D.C. ──────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Bogotá D.C.', 'Bogotá', 20000, 3),

-- ── Cundinamarca ─────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Cundinamarca', 'Soacha',       20000, 3),
  (gen_random_uuid()::text, 'Cundinamarca', 'Fusagasugá',   20000, 3),
  (gen_random_uuid()::text, 'Cundinamarca', 'Facatativá',   20000, 4),
  (gen_random_uuid()::text, 'Cundinamarca', 'Zipaquirá',    20000, 4),
  (gen_random_uuid()::text, 'Cundinamarca', 'Girardot',     20000, 3),

-- ── Antioquia ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Antioquia', 'Medellín',    20000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Bello',       20000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Envigado',    20000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Itagüí',      20000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Rionegro',    20000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Apartadó',    20000, 5),

-- ── Valle del Cauca ──────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Valle del Cauca', 'Cali',         20000, 3),
  (gen_random_uuid()::text, 'Valle del Cauca', 'Buenaventura', 20000, 5),
  (gen_random_uuid()::text, 'Valle del Cauca', 'Palmira',      20000, 3),
  (gen_random_uuid()::text, 'Valle del Cauca', 'Tuluá',        20000, 4),
  (gen_random_uuid()::text, 'Valle del Cauca', 'Buga',         20000, 4),

-- ── Tolima ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Tolima', 'Ibagué',      20000, 3),
  (gen_random_uuid()::text, 'Tolima', 'Espinal',     20000, 3),
  (gen_random_uuid()::text, 'Tolima', 'Honda',       20000, 3),
  (gen_random_uuid()::text, 'Tolima', 'Melgar',      20000, 3),

-- ── Cauca ────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Cauca', 'Popayán',    20000, 3),
  (gen_random_uuid()::text, 'Cauca', 'Santander de Quilichao', 20000, 3),

-- ── Nariño ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Nariño', 'Pasto',       20000, 4),
  (gen_random_uuid()::text, 'Nariño', 'Ipiales',     20000, 5),
  (gen_random_uuid()::text, 'Nariño', 'Tumaco',      20000, 6),

-- ── Caquetá ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Caquetá', 'Florencia',  20000, 3),

-- ── Putumayo ─────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Putumayo', 'Mocoa',      20000, 4),
  (gen_random_uuid()::text, 'Putumayo', 'Puerto Asís', 20000, 5),

-- ── Meta ─────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Meta', 'Villavicencio', 20000, 3),
  (gen_random_uuid()::text, 'Meta', 'Acacías',       20000, 4),

-- ── Santander ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Santander', 'Bucaramanga',     20000, 4),
  (gen_random_uuid()::text, 'Santander', 'Floridablanca',   20000, 4),
  (gen_random_uuid()::text, 'Santander', 'Barrancabermeja', 20000, 5),

-- ── Norte de Santander ───────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Norte de Santander', 'Cúcuta', 20000, 5),
  (gen_random_uuid()::text, 'Norte de Santander', 'Ocaña',  20000, 5),

-- ── Boyacá ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Boyacá', 'Tunja',    20000, 4),
  (gen_random_uuid()::text, 'Boyacá', 'Duitama',  20000, 4),
  (gen_random_uuid()::text, 'Boyacá', 'Sogamoso', 20000, 4),

-- ── Caldas ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Caldas', 'Manizales', 20000, 4),
  (gen_random_uuid()::text, 'Caldas', 'La Dorada', 20000, 3),

-- ── Risaralda ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Risaralda', 'Pereira',      20000, 4),
  (gen_random_uuid()::text, 'Risaralda', 'Dosquebradas', 20000, 4),

-- ── Quindío ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Quindío', 'Armenia', 20000, 4),

-- ── Atlántico ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Atlántico', 'Barranquilla', 20000, 5),
  (gen_random_uuid()::text, 'Atlántico', 'Soledad',      20000, 5),

-- ── Bolívar ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Bolívar', 'Cartagena', 20000, 5),
  (gen_random_uuid()::text, 'Bolívar', 'Magangué',  20000, 6),

-- ── Córdoba ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Córdoba', 'Montería', 20000, 5),
  (gen_random_uuid()::text, 'Córdoba', 'Cereté',   20000, 6),

-- ── Sucre ────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Sucre', 'Sincelejo', 20000, 5),

-- ── Magdalena ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Magdalena', 'Santa Marta', 20000, 5),
  (gen_random_uuid()::text, 'Magdalena', 'Ciénaga',     20000, 5),

-- ── Cesar ────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Cesar', 'Valledupar', 20000, 5),

-- ── La Guajira ───────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'La Guajira', 'Riohacha', 20000, 6),
  (gen_random_uuid()::text, 'La Guajira', 'Maicao',   20000, 6),

-- ── Chocó ────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Chocó', 'Quibdó', 20000, 6),

-- ── Arauca ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Arauca', 'Arauca', 20000, 6),

-- ── Casanare ─────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Casanare', 'Yopal', 20000, 5),

-- ── Guaviare ─────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Guaviare', 'San José del Guaviare', 20000, 7),

-- ── Amazonas ─────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Amazonas', 'Leticia', 20000, 8),

-- ── Vaupés ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Vaupés', 'Mitú', 20000, 8),

-- ── Guainía ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Guainía', 'Inírida', 20000, 8),

-- ── Vichada ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Vichada', 'Puerto Carreño', 20000, 8),

-- ── San Andrés y Providencia ─────────────────────────────────────────────────
  (gen_random_uuid()::text, 'San Andrés y Providencia', 'San Andrés', 20000, 7)

ON CONFLICT ("department", "city") DO NOTHING;
