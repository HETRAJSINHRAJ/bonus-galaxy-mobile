/**
 * Data Management Hook for Bonus Galaxy Mobile
 * 
 * This hook provides easy access to all app data with automatic
 * loading states, error handling, and real API integration.
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@clerk/clerk-expo';
import { useApiClient } from '@/lib/api-client';

// Types
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'earn' | 'spend' | 'win';
  amount: number;
  description: string;
  metadata?: any;
  createdAt: string;
}

export interface Voucher {
  id: string;
  userId: string;
  voucherId: string;
  code: string;
  amount: number;
  status: 'active' | 'used' | 'expired';
  purchasedAt: string;
  usedAt?: string;
}

export interface Receipt {
  id: string;
  userId: string;
  amount: number;
  points: number;
  store: string;
  qrCode: string;
  imageUrl?: string;
  scannedAt: string;
}

// Hook for user data (handled by Clerk)
export function useUser() {
  const { user: clerkUser, isSignedIn, isLoaded } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const user = clerkUser ? {
    id: clerkUser.id,
    email: clerkUser.emailAddresses[0]?.emailAddress || '',
    firstName: clerkUser.firstName || '',
    lastName: clerkUser.lastName || '',
    imageUrl: clerkUser.imageUrl || '',
    createdAt: clerkUser.createdAt?.toString() || '',
    updatedAt: clerkUser.updatedAt?.toString() || '',
  } : null;

  return {
    user,
    loading,
    error,
    refetch: () => {}, // User data comes from Clerk
    updateUser: async () => null, // User updates handled by Clerk
  };
}

// Hook for points data
export function usePoints() {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const apiClient = useApiClient();
  const [points, setPoints] = useState<{ balance: number; earned: number; spent: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPoints = useCallback(async (useCache = true) => {
    if (!isLoaded || !isSignedIn || !userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const pointsData = await apiClient.getPoints();
      setPoints(pointsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch points');
    } finally {
      setLoading(false);
    }
  }, [isLoaded, isSignedIn, userId, apiClient]);

  useEffect(() => {
    fetchPoints();
  }, [fetchPoints]);

  return {
    points,
    loading,
    error,
    refetch: () => fetchPoints(false),
  };
}

// Hook for transactions
export function useTransactions(limit = 50) {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const apiClient = useApiClient();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async (useCache = true) => {
    if (!isLoaded || !isSignedIn || !userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const transactionsData = await apiClient.getTransactions(limit);
      setTransactions(transactionsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, userId, limit, apiClient]);

  const addTransaction = useCallback(async (transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt'>) => {
    if (!userId) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const newTransaction = await apiClient.createTransaction(transaction);
      if (newTransaction) {
        setTransactions(prev => [newTransaction, ...prev]);
      }
      return newTransaction;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add transaction');
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId, apiClient]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return {
    transactions,
    loading,
    error,
    refetch: () => fetchTransactions(false),
    addTransaction,
  };
}

// Hook for receipts
export function useReceipts(limit = 20) {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const apiClient = useApiClient();
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReceipts = useCallback(async (useCache = true) => {
    if (!isLoaded || !isSignedIn || !userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const receiptsData = await apiClient.getReceipts(limit);
      setReceipts(receiptsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch receipts');
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, userId, limit, apiClient]);

  const scanReceipt = useCallback(async (qrCode: string) => {
    if (!userId) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiClient.scanReceipt(qrCode);
      if (result?.success) {
        // Refresh receipts after successful scan
        await fetchReceipts(false);
        return result;
      } else {
        // Return the error result for proper error handling
        return result;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to scan receipt';
      setError(errorMessage);
      return {
        success: false,
        points: 0,
        amount: 0,
        receipt: {} as Receipt,
        error: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  }, [userId, apiClient, fetchReceipts]);

  useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  return {
    receipts,
    loading,
    error,
    refetch: () => fetchReceipts(false),
    scanReceipt,
  };
}

// Hook for vouchers
export function useVouchers() {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const apiClient = useApiClient();
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVouchers = useCallback(async (useCache = true) => {
    if (!isLoaded || !isSignedIn || !userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const vouchersData = await apiClient.getVouchers();
      setVouchers(vouchersData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch vouchers');
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, userId, apiClient]);

  const purchaseVoucher = useCallback(async (voucherId: string, pointsCost: number) => {
    if (!userId) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const voucher = await apiClient.purchaseVoucher(voucherId, pointsCost);
      if (voucher) {
        setVouchers(prev => [...prev, voucher]);
      }
      return voucher;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to purchase voucher');
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId, apiClient]);

  const redeemVoucher = useCallback(async (voucherId: string) => {
    if (!userId) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiClient.redeemVoucher(voucherId);
      if (result?.success) {
        // Update voucher status locally
        setVouchers(prev => 
          prev.map(v => 
            v.id === voucherId 
              ? { ...v, status: 'used' as const, usedAt: new Date().toISOString() }
              : v
          )
        );
      }
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to redeem voucher');
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId, apiClient]);

  useEffect(() => {
    fetchVouchers();
  }, [fetchVouchers]);

  return {
    vouchers,
    loading,
    error,
    refetch: () => fetchVouchers(false),
    purchaseVoucher,
    redeemVoucher,
  };
}

// Hook for dashboard stats
export function useDashboardStats() {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const apiClient = useApiClient();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async (useCache = true) => {
    if (!isLoaded || !isSignedIn || !userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const statsData = await apiClient.getDashboardStats();
      setStats(statsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, userId, apiClient]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refetch: () => fetchStats(false),
  };
}

// Hook for leaderboard
export function useLeaderboard(limit = 10) {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const [leaderboard, setLeaderboard] = useState<Array<{ userId: string; name: string; points: number; rank: number }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    if (!isLoaded || !isSignedIn || !userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // For now, return empty array as leaderboard isn't implemented yet
      setLeaderboard([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, userId, limit]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  return {
    leaderboard,
    loading,
    error,
    refetch: fetchLeaderboard,
  };
}

// Combined hook for all data
export function useAppData() {
  const { userId } = useAuth();
  const user = useUser();
  const points = usePoints();
  const transactions = useTransactions();
  const receipts = useReceipts();
  const vouchers = useVouchers();
  const dashboardStats = useDashboardStats();

  const refreshAll = useCallback(async () => {
    if (!userId) return;
    
    user.refetch();
    points.refetch();
    transactions.refetch();
    receipts.refetch();
    vouchers.refetch();
    dashboardStats.refetch();
  }, [userId, user, points, transactions, receipts, vouchers, dashboardStats]);

  return {
    user,
    points,
    transactions,
    receipts,
    vouchers,
    dashboardStats,
    refreshAll,
  };
}