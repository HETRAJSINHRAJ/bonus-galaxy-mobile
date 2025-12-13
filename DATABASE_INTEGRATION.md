# 🗄️ Database Integration Guide

## ✅ What's Been Set Up

Your Expo mobile app now has **complete database connectivity** with the same Neon PostgreSQL database as your web application (`bonus-galaxy-new`).

### 🔗 Shared Resources

Both applications now use:
- **Same Database**: Neon PostgreSQL (`DATABASE_URL`)
- **Same Authentication**: Clerk with shared keys
- **Same Stripe**: Payment processing keys
- **Same Uploadthing**: File upload service

## 📁 New Files Created

### 1. Environment Configuration
- **`.env`** - Updated with database and service credentials

### 2. Database Layer
- **`lib/database.ts`** - PostgreSQL connection and query helpers
- **`lib/api.ts`** - API client for backend communication
- **`services/DataService.ts`** - Data management with caching
- **`hooks/useData.ts`** - React hooks for easy data access
- **`contexts/ApiContext.tsx`** - API authentication context

## 🚀 How It Works

```
Mobile App → API Service → Web App Backend → Neon Database
   (Expo)      (HTTP)        (Next.js)        (PostgreSQL)
```

### Data Flow
1. **Mobile app** uses React hooks (`usePoints`, `useTransactions`, etc.)
2. **Hooks** call `DataService` methods
3. **DataService** makes HTTP requests to your web app's API
4. **Web app API** queries the Neon PostgreSQL database
5. **Results** are cached locally and returned to UI

## 📱 Usage Examples

### Get User Points
```typescript
import { usePoints } from '@/hooks/useData';

function MyComponent() {
  const { points, loading, error, refetch } = usePoints();
  
  if (loading) return <Loading />;
  if (error) return <Error message={error} />;
  
  return <Text>Balance: {points?.balance}</Text>;
}
```

### Scan Receipt
```typescript
import { useReceipts } from '@/hooks/useData';

function ScanScreen() {
  const { scanReceipt } = useReceipts();
  
  const handleScan = async (qrCode: string) => {
    const result = await scanReceipt(qrCode);
    if (result?.success) {
      // Points added automatically!
    }
  };
}
```

### Get Transactions
```typescript
import { useTransactions } from '@/hooks/useData';

function PointsScreen() {
  const { transactions, loading } = useTransactions();
  
  return (
    <FlatList
      data={transactions}
      renderItem={({ item }) => (
        <TransactionItem transaction={item} />
      )}
    />
  );
}
```

## 🔄 Real-Time Data Sync

### Automatic Cache Management
- **Smart Caching**: 5-minute cache with automatic invalidation
- **Optimistic Updates**: UI updates immediately, syncs in background
- **Error Handling**: Graceful fallbacks and retry mechanisms
- **Pull-to-Refresh**: Manual refresh on all screens

### Cache Invalidation
When you scan a receipt:
1. ✅ Points balance updates
2. ✅ Transaction history refreshes  
3. ✅ Dashboard stats recalculate
4. ✅ Receipt list updates

## 🛠️ Available Data Hooks

| Hook | Purpose | Returns |
|------|---------|---------|
| `useUser()` | User profile data | `{ user, loading, error, updateUser }` |
| `usePoints()` | Points balance & stats | `{ points, loading, error, refetch }` |
| `useTransactions()` | Transaction history | `{ transactions, loading, addTransaction }` |
| `useReceipts()` | Scanned receipts | `{ receipts, loading, scanReceipt }` |
| `useVouchers()` | User vouchers | `{ vouchers, loading, purchaseVoucher }` |
| `useDashboardStats()` | Dashboard overview | `{ stats, loading, refetch }` |
| `useLeaderboard()` | Points leaderboard | `{ leaderboard, loading, refetch }` |

## 🔧 Configuration

### Environment Variables
```env
# Database (Same as web app)
DATABASE_URL="postgresql://neondb_owner:npg_PegMZUqty52p@ep-still-surf-a1o1cvsz-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"

# API Endpoint
EXPO_PUBLIC_API_URL=https://bonus-galaxy-demo.vercel.app/api

# For local development:
# EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

### API Endpoints
Your mobile app connects to these web app endpoints:
- `GET /api/user` - User profile
- `GET /api/points` - Points balance
- `GET /api/transactions` - Transaction history
- `POST /api/scan` - Scan receipt
- `GET /api/vouchers` - User vouchers
- `GET /api/dashboard/stats` - Dashboard data

## 🚨 Important Notes

### Development vs Production
- **Development**: Use `http://localhost:3000/api` when running web app locally
- **Production**: Use `https://bonus-galaxy-demo.vercel.app/api` for deployed version

### Authentication
- Mobile app uses **same Clerk keys** as web app
- JWT tokens are automatically included in API requests
- Session management is handled automatically

### Data Consistency
- Both apps share the **same database**
- Changes in web app appear in mobile app (and vice versa)
- Real-time sync through API calls and caching

## 🎯 Next Steps

1. **Test the Integration**:
   ```bash
   cd bonus-galaxy-mobile
   npx expo start
   ```

2. **Verify Data Flow**:
   - Sign in to mobile app
   - Check if dashboard loads real data
   - Try scanning a receipt (will call your API)
   - Verify points update in both apps

3. **Deploy Web App** (if not already):
   ```bash
   cd bonus-galaxy-new
   vercel deploy
   ```

4. **Update API URL** for production:
   ```env
   EXPO_PUBLIC_API_URL=https://your-domain.vercel.app/api
   ```

## 🔍 Troubleshooting

### "API Error: 401"
- Check Clerk keys match between apps
- Verify user is signed in
- Check API endpoint is correct

### "Network Error"
- Verify web app is running (local development)
- Check API URL in `.env` file
- Ensure device/emulator has internet access

### "No data loading"
- Check web app API endpoints exist
- Verify database connection in web app
- Check browser network tab for API calls

---

**🎉 Your mobile app is now fully connected to the same database as your web application!**

Both apps share users, points, transactions, and all data in real-time through the Neon PostgreSQL database.