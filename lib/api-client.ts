/**
 * API Client for Bonus Galaxy Mobile
 * 
 * This client connects to the web application's API endpoints
 * to access the shared Neon PostgreSQL database.
 */

import { useAuth } from '@clerk/clerk-expo';

// API Configuration
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://bonus-galaxy-demo.vercel.app/api';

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

// API Client Class
class ApiClient {
  private baseUrl: string;
  private getToken: (() => Promise<string | null>) | null = null;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  // Set auth token getter
  setTokenGetter(getToken: () => Promise<string | null>) {
    this.getToken = getToken;
  }

  // Make authenticated request
  private async request(endpoint: string, options: RequestInit = {}) {
    const token = this.getToken ? await this.getToken() : null;
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, config);
      
      if (!response.ok) {
        const error = await response.text();
        throw new Error(`API Error: ${response.status} - ${error}`);
      }

      return response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Points and transactions
  async getPoints(): Promise<{ balance: number; earned: number; spent: number }> {
    return this.request('/mobile/points');
  }

  async getTransactions(limit = 50): Promise<Transaction[]> {
    return this.request(`/mobile/transactions?limit=${limit}`);
  }

  async addTransaction(transaction: { type: string; amount: number; description?: string }): Promise<Transaction> {
    return this.request('/mobile/transactions', {
      method: 'POST',
      body: JSON.stringify(transaction),
    });
  }

  // Receipt scanning
  async scanReceipt(qrCode: string): Promise<{ success: boolean; points: number; amount: number; receipt: Receipt; error?: string }> {
    try {
      // Use the mobile-specific endpoint that now has the same logic as web app
      return await this.request('/mobile/scan', {
        method: 'POST',
        body: JSON.stringify({ qrCode }),
      });
    } catch (error) {
      // Handle API errors and return them in a consistent format
      if (error instanceof Error) {
        const errorMessage = error.message;
        return {
          success: false,
          points: 0,
          amount: 0,
          receipt: {} as Receipt,
          error: errorMessage,
        };
      }
      throw error;
    }
  }

  async getReceipts(limit = 20): Promise<Receipt[]> {
    return this.request(`/mobile/receipts?limit=${limit}`);
  }

  // Vouchers
  async getVouchers(): Promise<Voucher[]> {
    return this.request('/mobile/vouchers');
  }

  async purchaseVoucher(voucherId: string, pointsCost: number): Promise<Voucher> {
    return this.request('/mobile/vouchers/purchase', {
      method: 'POST',
      body: JSON.stringify({ voucherId, pointsCost }),
    });
  }

  async redeemVoucher(voucherId: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/mobile/vouchers/${voucherId}/redeem`, {
      method: 'POST',
    });
  }

  // Dashboard stats
  async getDashboardStats(): Promise<{
    totalReceipts: number;
    totalExpenses: number;
    pointsBalance: number;
    monthlyStats: {
      receipts: number;
      monthChange: number;
    };
    monthlySpending: Array<{
      month: string;
      amount: number;
    }>;
  }> {
    return this.request('/mobile/dashboard/stats');
  }
}

// Create singleton instance
const apiClient = new ApiClient();

// Custom hook for API with authentication
export function useApiClient() {
  const { getToken, isLoaded } = useAuth();

  // Set token getter when Clerk is loaded
  if (isLoaded && getToken && !apiClient['getToken']) {
    apiClient.setTokenGetter(getToken);
  }

  return apiClient;
}

// Export the client for direct use
export { apiClient };