-- Actualizar tarifa de envío de Neiva a $6.000
UPDATE "ShippingRate"
SET "cost" = 6000
WHERE "city" = 'Neiva' AND "department" = 'Huila';
