-- CreateTable
CREATE TABLE "EcommerceProduct" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "cost" INTEGER NOT NULL,
    "sales" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT '在售',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EcommerceProduct_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EcommerceProduct_userId_status_idx" ON "EcommerceProduct"("userId", "status");

-- AddForeignKey
ALTER TABLE "EcommerceProduct" ADD CONSTRAINT "EcommerceProduct_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
