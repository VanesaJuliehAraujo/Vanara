CREATE TYPE "BabySize_new" AS ENUM ('SESGO');
ALTER TABLE "ProductVariant" ALTER COLUMN size TYPE "BabySize_new" USING size::text::"BabySize_new";
DROP TYPE "BabySize";
ALTER TYPE "BabySize_new" RENAME TO "BabySize";
