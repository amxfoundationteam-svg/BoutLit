-- Run this in Neon's SQL Editor (console.neon.tech → your project → SQL Editor)
-- This creates all BoutLit tables from scratch.
-- If you already have tables, the IF NOT EXISTS clauses will skip them safely.

CREATE TYPE IF NOT EXISTS "Role" AS ENUM ('BUYER', 'SELLER', 'ADMIN');
CREATE TYPE IF NOT EXISTS "StreamStatus" AS ENUM ('SCHEDULED', 'LIVE', 'ENDED');
CREATE TYPE IF NOT EXISTS "OrderStatus" AS ENUM ('PENDING', 'PAID', 'CANCELLED', 'REFUNDED');
CREATE TYPE IF NOT EXISTS "WalletTxType" AS ENUM ('REWARD', 'SPEND', 'WITHDRAWAL');

CREATE TABLE IF NOT EXISTS "User" (
  "id"           TEXT PRIMARY KEY,
  "email"        TEXT UNIQUE NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "name"         TEXT,
  "role"         "Role" NOT NULL DEFAULT 'BUYER',
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "Wallet" (
  "id"        TEXT PRIMARY KEY,
  "userId"    TEXT UNIQUE NOT NULL REFERENCES "User"("id"),
  "balance"   INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "SellerProfile" (
  "id"              TEXT PRIMARY KEY,
  "userId"          TEXT UNIQUE NOT NULL REFERENCES "User"("id"),
  "stripeAccountId" TEXT,
  "stripeOnboarded" BOOLEAN NOT NULL DEFAULT FALSE,
  "displayName"     TEXT NOT NULL,
  "bio"             TEXT,
  "avatarUrl"       TEXT
);

CREATE TABLE IF NOT EXISTS "Stream" (
  "id"           TEXT PRIMARY KEY,
  "sellerId"     TEXT NOT NULL REFERENCES "SellerProfile"("id"),
  "title"        TEXT NOT NULL,
  "description"  TEXT,
  "status"       "StreamStatus" NOT NULL DEFAULT 'SCHEDULED',
  "agoraChannel" TEXT UNIQUE NOT NULL,
  "thumbnailUrl" TEXT,
  "category"     TEXT,
  "scheduledAt"  TIMESTAMPTZ,
  "startedAt"    TIMESTAMPTZ,
  "endedAt"      TIMESTAMPTZ,
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "Product" (
  "id"          TEXT PRIMARY KEY,
  "sellerId"    TEXT NOT NULL REFERENCES "SellerProfile"("id"),
  "streamId"    TEXT REFERENCES "Stream"("id"),
  "title"       TEXT NOT NULL,
  "description" TEXT,
  "price"       INTEGER NOT NULL,
  "inventory"   INTEGER NOT NULL DEFAULT 0,
  "imageUrl"    TEXT,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "Order" (
  "id"                    TEXT PRIMARY KEY,
  "buyerId"               TEXT NOT NULL REFERENCES "User"("id"),
  "productId"             TEXT NOT NULL REFERENCES "Product"("id"),
  "quantity"              INTEGER NOT NULL DEFAULT 1,
  "subtotal"              INTEGER NOT NULL,
  "platformFee"           INTEGER NOT NULL,
  "sellerAmount"          INTEGER NOT NULL,
  "rewardAmount"          INTEGER NOT NULL,
  "walletAmountApplied"   INTEGER NOT NULL DEFAULT 0,
  "status"                "OrderStatus" NOT NULL DEFAULT 'PENDING',
  "stripePaymentIntentId" TEXT UNIQUE,
  "createdAt"             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "WalletTx" (
  "id"        TEXT PRIMARY KEY,
  "userId"    TEXT NOT NULL REFERENCES "User"("id"),
  "type"      "WalletTxType" NOT NULL,
  "amount"    INTEGER NOT NULL,
  "orderId"   TEXT UNIQUE REFERENCES "Order"("id"),
  "note"      TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add category column to Stream if upgrading from an older schema
ALTER TABLE "Stream" ADD COLUMN IF NOT EXISTS "category" TEXT;
