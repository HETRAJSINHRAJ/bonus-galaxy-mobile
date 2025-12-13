/**
 * Database Configuration for Bonus Galaxy Mobile
 * 
 * This file provides database connectivity using Prisma Client
 * to connect to the same Neon PostgreSQL database as the web application.
 * 
 * Note: React Native doesn't support direct PostgreSQL connections,
 * so we use Prisma Client which handles the connection through its engine.
 */

import { PrismaClient } from '@prisma/client';

// Create Prisma client instance
let prisma: PrismaClient | null = null;

export function getPrismaClient(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient({
      log: ['error', 'warn'],
    });
  }
  return prisma;
}

// Database connection helper
export async function connectToDatabase() {
  try {
    const client = getPrismaClient();
    await client.$connect();
    console.log('✅ Connected to Neon PostgreSQL database via Prisma');
    return client;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
}

// Close database connection
export async function closeDatabaseConnection() {
  if (prisma) {
    await prisma.$disconnect();
    prisma = null;
    console.log('🔌 Database connection closed');
  }
}

// Database Models - Using Prisma Client

// User Points Operations
export async function getUserPoints(userId: string) {
  const prisma = getPrismaClient();
  
  const transactions = await prisma.pointsTransaction.aggregate({
    where: { userId },
    _sum: {
      amount: true,
    },
    _count: true,
  });

  const earnTransactions = await prisma.pointsTransaction.aggregate({
    where: { userId, type: 'earn' },
    _sum: { amount: true },
  });

  const spendTransactions = await prisma.pointsTransaction.aggregate({
    where: { userId, type: 'spend' },
    _sum: { amount: true },
  });

  const earned = earnTransactions._sum.amount || 0;
  const spent = spendTransactions._sum.amount || 0;
  const balance = earned - spent;

  return { earned, spent, balance };
}

// Transactions Operations
export async function getUserTransactions(userId: string, limit: number = 50) {
  const prisma = getPrismaClient();
  
  const transactions = await prisma.pointsTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return transactions;
}

export async function createTransaction(userId: string, amount: number, type: string, description?: string, receiptId?: string) {
  const prisma = getPrismaClient();
  
  const transaction = await prisma.pointsTransaction.create({
    data: {
      userId,
      amount,
      type,
      description,
      receiptId,
    },
  });

  return transaction;
}

// Receipts Operations
export async function getUserReceipts(userId: string, limit: number = 20) {
  const prisma = getPrismaClient();
  
  const receipts = await prisma.receipt.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return receipts;
}

export async function createReceipt(userId: string, qrCodeData: string, receiptDate: Date, amount: number, taxId?: string, pointsEarned: number = 0) {
  const prisma = getPrismaClient();
  
  const receipt = await prisma.receipt.create({
    data: {
      userId,
      qrCodeData,
      receiptDate,
      amount,
      taxId,
      pointsEarned,
    },
  });

  return receipt;
}

// Vouchers Operations
export async function getAvailableVouchers() {
  const prisma = getPrismaClient();
  
  const vouchers = await prisma.voucher.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
  });

  return vouchers;
}

export async function getUserVoucherPurchases(userId: string) {
  const prisma = getPrismaClient();
  
  const voucherPurchases = await prisma.voucherPurchase.findMany({
    where: { userId },
    include: {
      voucher: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return voucherPurchases.map(vp => ({
    id: vp.id,
    userId: vp.userId,
    voucherId: vp.voucherId,
    stripeSessionId: vp.stripeSessionId,
    status: vp.status,
    amount: vp.amount,
    createdAt: vp.createdAt,
    updatedAt: vp.updatedAt,
    name: vp.voucher.name,
    description: vp.voucher.description,
    partnerName: vp.voucher.partnerName,
    partnerLogoUrl: vp.voucher.partnerLogoUrl,
    price: vp.voucher.price,
    pointsCost: vp.voucher.pointsCost,
    discountPercent: vp.voucher.discountPercent,
  }));
}

export async function createVoucherPurchase(userId: string, voucherId: string, amount: number, stripeSessionId?: string) {
  const prisma = getPrismaClient();
  
  const voucherPurchase = await prisma.voucherPurchase.create({
    data: {
      userId,
      voucherId,
      amount,
      status: 'completed',
      stripeSessionId,
    },
  });

  return voucherPurchase;
}

// Dashboard Stats
export async function getDashboardStats(userId: string) {
  const prisma = getPrismaClient();
  
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Get receipt stats
  const receiptsStats = await prisma.receipt.aggregate({
    where: { userId },
    _count: true,
    _sum: { amount: true },
  });

  const monthlyReceiptsStats = await prisma.receipt.aggregate({
    where: { 
      userId,
      createdAt: { gte: startOfMonth }
    },
    _count: true,
    _sum: { amount: true },
  });

  // Get points stats
  const pointsStats = await prisma.pointsTransaction.aggregate({
    where: { userId },
    _sum: { amount: true },
  });

  const earnedPoints = await prisma.pointsTransaction.aggregate({
    where: { userId, type: 'earn' },
    _sum: { amount: true },
  });

  const spentPoints = await prisma.pointsTransaction.aggregate({
    where: { userId, type: 'spend' },
    _sum: { amount: true },
  });

  const monthlyEarnedPoints = await prisma.pointsTransaction.aggregate({
    where: { 
      userId, 
      type: 'earn',
      createdAt: { gte: startOfMonth }
    },
    _sum: { amount: true },
  });

  // Get recent receipts
  const recentReceipts = await prisma.receipt.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  const earned = earnedPoints._sum.amount || 0;
  const spent = spentPoints._sum.amount || 0;
  const balance = earned - spent;

  return {
    totalReceipts: receiptsStats._count || 0,
    totalExpenses: receiptsStats._sum.amount || 0,
    pointsBalance: balance,
    monthlyStats: {
      receipts: monthlyReceiptsStats._count || 0,
      expenses: monthlyReceiptsStats._sum.amount || 0,
      points: monthlyEarnedPoints._sum.amount || 0,
    },
    recentReceipts: recentReceipts.map(receipt => ({
      id: receipt.id,
      amount: receipt.amount,
      store: receipt.taxId || 'Unknown Store',
      points: receipt.pointsEarned,
      scannedAt: receipt.createdAt,
    })),
  };
}