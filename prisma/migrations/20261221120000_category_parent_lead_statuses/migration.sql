-- Підкатегорії та SEO категорій
ALTER TABLE "categories"
ADD COLUMN "parentId" UUID,
ADD COLUMN "seoTitle" TEXT,
ADD COLUMN "seoDescription" TEXT;

ALTER TABLE "categories"
ADD CONSTRAINT "categories_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "categories_parentId_idx" ON "categories"("parentId");

-- Статуси заявок: Виконана → Замовлення, Скасована → Відмова (перейменування переносить і старі заявки)
ALTER TYPE "LeadStatus" RENAME VALUE 'DONE' TO 'ORDERED';
ALTER TYPE "LeadStatus" RENAME VALUE 'CANCELED' TO 'REJECTED';
ALTER TYPE "LeadStatus" ADD VALUE 'CALCULATION' BEFORE 'ORDERED';
ALTER TYPE "LeadStatus" ADD VALUE 'OFFER' BEFORE 'ORDERED';

ALTER TABLE "leads" ADD COLUMN "rejectReason" TEXT;
