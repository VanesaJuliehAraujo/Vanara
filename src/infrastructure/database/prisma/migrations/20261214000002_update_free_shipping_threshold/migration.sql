-- Actualizar umbral de envío gratis a $280.000 COP y eliminar descuento primera compra
UPDATE "AppConfig" SET "value" = '280000' WHERE "key" = 'free_shipping_threshold';
DELETE FROM "AppConfig" WHERE "key" = 'first_purchase_discount_pct';
