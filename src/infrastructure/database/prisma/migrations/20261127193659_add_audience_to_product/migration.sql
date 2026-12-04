-- CreateEnum
CREATE TYPE "Audience" AS ENUM ('BEBE', 'ADULTO', 'TODOS');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "audience" "Audience" NOT NULL DEFAULT 'BEBE';
