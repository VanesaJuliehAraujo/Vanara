-- Seed inicial de tarifas de envío por departamento y ciudad principal
-- Basado en envíos desde Palermo, Huila
-- Costos en COP. Editable desde el panel de administración.

INSERT INTO "ShippingRate" ("id", "department", "city", "cost", "deliveryDays")
VALUES

-- ── Huila (local) ────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Huila', 'Neiva',         8000, 2),
  (gen_random_uuid()::text, 'Huila', 'Palermo',       6000, 1),
  (gen_random_uuid()::text, 'Huila', 'Pitalito',      8000, 2),
  (gen_random_uuid()::text, 'Huila', 'Garzón',        8000, 2),
  (gen_random_uuid()::text, 'Huila', 'La Plata',      8000, 2),

-- ── Bogotá D.C. ──────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Bogotá D.C.', 'Bogotá', 13000, 3),

-- ── Cundinamarca ─────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Cundinamarca', 'Soacha',       13000, 3),
  (gen_random_uuid()::text, 'Cundinamarca', 'Fusagasugá',   13000, 3),
  (gen_random_uuid()::text, 'Cundinamarca', 'Facatativá',   13000, 4),
  (gen_random_uuid()::text, 'Cundinamarca', 'Zipaquirá',    13000, 4),
  (gen_random_uuid()::text, 'Cundinamarca', 'Girardot',     13000, 3),

-- ── Antioquia ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Antioquia', 'Medellín',    14000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Bello',       14000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Envigado',    14000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Itagüí',      14000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Rionegro',    14000, 4),
  (gen_random_uuid()::text, 'Antioquia', 'Apartadó',    15000, 5),

-- ── Valle del Cauca ──────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Valle del Cauca', 'Cali',         14000, 3),
  (gen_random_uuid()::text, 'Valle del Cauca', 'Buenaventura', 15000, 5),
  (gen_random_uuid()::text, 'Valle del Cauca', 'Palmira',      14000, 3),
  (gen_random_uuid()::text, 'Valle del Cauca', 'Tuluá',        14000, 4),
  (gen_random_uuid()::text, 'Valle del Cauca', 'Buga',         14000, 4),

-- ── Tolima ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Tolima', 'Ibagué',      12000, 3),
  (gen_random_uuid()::text, 'Tolima', 'Espinal',     12000, 3),
  (gen_random_uuid()::text, 'Tolima', 'Honda',       12000, 3),
  (gen_random_uuid()::text, 'Tolima', 'Melgar',      12000, 3),

-- ── Cauca ────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Cauca', 'Popayán',    12000, 3),
  (gen_random_uuid()::text, 'Cauca', 'Santander de Quilichao', 12000, 3),

-- ── Nariño ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Nariño', 'Pasto',       14000, 4),
  (gen_random_uuid()::text, 'Nariño', 'Ipiales',     15000, 5),
  (gen_random_uuid()::text, 'Nariño', 'Tumaco',      16000, 6),

-- ── Caquetá ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Caquetá', 'Florencia',  12000, 3),

-- ── Putumayo ─────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Putumayo', 'Mocoa',      14000, 4),
  (gen_random_uuid()::text, 'Putumayo', 'Puerto Asís', 15000, 5),

-- ── Meta ─────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Meta', 'Villavicencio', 12000, 3),
  (gen_random_uuid()::text, 'Meta', 'Acacías',       13000, 4),

-- ── Santander ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Santander', 'Bucaramanga',  14000, 4),
  (gen_random_uuid()::text, 'Santander', 'Floridablanca', 14000, 4),
  (gen_random_uuid()::text, 'Santander', 'Barrancabermeja', 15000, 5),

-- ── Norte de Santander ───────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Norte de Santander', 'Cúcuta',      14000, 5),
  (gen_random_uuid()::text, 'Norte de Santander', 'Ocaña',       15000, 5),

-- ── Boyacá ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Boyacá', 'Tunja',       14000, 4),
  (gen_random_uuid()::text, 'Boyacá', 'Duitama',     14000, 4),
  (gen_random_uuid()::text, 'Boyacá', 'Sogamoso',    14000, 4),

-- ── Caldas ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Caldas', 'Manizales',   14000, 4),
  (gen_random_uuid()::text, 'Caldas', 'La Dorada',   13000, 3),

-- ── Risaralda ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Risaralda', 'Pereira',     14000, 4),
  (gen_random_uuid()::text, 'Risaralda', 'Dosquebradas', 14000, 4),

-- ── Quindío ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Quindío', 'Armenia',     14000, 4),

-- ── Atlántico ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Atlántico', 'Barranquilla', 15000, 5),
  (gen_random_uuid()::text, 'Atlántico', 'Soledad',      15000, 5),

-- ── Bolívar ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Bolívar', 'Cartagena',   15000, 5),
  (gen_random_uuid()::text, 'Bolívar', 'Magangué',    16000, 6),

-- ── Córdoba ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Córdoba', 'Montería',    15000, 5),
  (gen_random_uuid()::text, 'Córdoba', 'Cereté',      16000, 6),

-- ── Sucre ────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Sucre', 'Sincelejo',    15000, 5),

-- ── Magdalena ────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Magdalena', 'Santa Marta',  15000, 5),
  (gen_random_uuid()::text, 'Magdalena', 'Ciénaga',      15000, 5),

-- ── Cesar ────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Cesar', 'Valledupar',   15000, 5),

-- ── La Guajira ───────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'La Guajira', 'Riohacha',    16000, 6),
  (gen_random_uuid()::text, 'La Guajira', 'Maicao',      16000, 6),

-- ── Chocó ────────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Chocó', 'Quibdó',      18000, 6),

-- ── Arauca ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Arauca', 'Arauca',      16000, 6),

-- ── Casanare ─────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Casanare', 'Yopal',       14000, 5),

-- ── Guaviare ─────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Guaviare', 'San José del Guaviare', 20000, 7),

-- ── Amazonas ─────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Amazonas', 'Leticia',     22000, 8),

-- ── Vaupés ───────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Vaupés', 'Mitú',        22000, 8),

-- ── Guainía ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Guainía', 'Inírida',     22000, 8),

-- ── Vichada ──────────────────────────────────────────────────────────────────
  (gen_random_uuid()::text, 'Vichada', 'Puerto Carreño', 22000, 8),

-- ── San Andrés y Providencia ─────────────────────────────────────────────────
  (gen_random_uuid()::text, 'San Andrés y Providencia', 'San Andrés', 20000, 7)

ON CONFLICT ("department", "city") DO NOTHING;
