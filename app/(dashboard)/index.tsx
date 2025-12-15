import { useState, useRef, useCallback, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { useRouter, Redirect, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDashboardStats, usePoints, useReceipts } from '@/hooks/useData';
import { formatCurrency, formatPoints } from '@/lib/utils';



export default function DashboardScreen() {
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const { t } = useLanguage();
  const params = useLocalSearchParams();
  const [refreshing, setRefreshing] = useState(false);
  const [silentRefreshing, setSilentRefreshing] = useState(false);
  const [showScanSuccess, setShowScanSuccess] = useState(false);
  const hasRefreshedOnFocus = useRef(false);
  const isInitialLoad = useRef(true);
  const hasShownSuccessForScan = useRef(false);

  // Use real data hooks
  const { stats: dashboardStats, loading: statsLoading, error: statsError, refetch: refetchStats } = useDashboardStats();
  const { points, loading: pointsLoading, refetch: refetchPoints } = usePoints();
  const { receipts, loading: receiptsLoading, refetch: refetchReceipts } = useReceipts(5);

  // Create stable references to refetch functions
  const refetchStatsRef = useRef(refetchStats);
  const refetchPointsRef = useRef(refetchPoints);
  const refetchReceiptsRef = useRef(refetchReceipts);
  
  // Update refs when functions change
  refetchStatsRef.current = refetchStats;
  refetchPointsRef.current = refetchPoints;
  refetchReceiptsRef.current = refetchReceipts;

  // Handle success parameter from scan screen
  useEffect(() => {
    if (params.scanSuccess === 'true' && !hasShownSuccessForScan.current) {
      hasShownSuccessForScan.current = true;
      setShowScanSuccess(true);
      setTimeout(() => setShowScanSuccess(false), 3000);
      
      // Clear the parameter to prevent showing again
      router.setParams({ scanSuccess: undefined });
    }
  }, [params.scanSuccess, router]);

  // Refresh data once when screen comes into focus (e.g., after scanning)
  useFocusEffect(
    useCallback(() => {
      // Mark that initial load is complete immediately on first focus
      const wasInitialLoad = isInitialLoad.current;
      if (wasInitialLoad) {
        isInitialLoad.current = false;
      }
      
      // Only refresh once per focus to avoid infinite loops
      if (!hasRefreshedOnFocus.current) {
        hasRefreshedOnFocus.current = true;
        
        // Use a small delay to ensure smooth navigation
        const refreshTimer = setTimeout(async () => {
          setSilentRefreshing(true);
          try {
            // Call refetch functions using stable refs
            await Promise.all([
              refetchStatsRef.current(),
              refetchPointsRef.current(), 
              refetchReceiptsRef.current(),
            ]);
          } catch (error) {
            console.error('Focus refresh error:', error);
          } finally {
            setSilentRefreshing(false);
          }
        }, 100); // Reduced delay for faster refresh

        return () => clearTimeout(refreshTimer);
      }
      
      // Reset the flag when the screen loses focus
      return () => {
        hasRefreshedOnFocus.current = false;
      };
    }, []) // Empty dependency array to prevent infinite loops
  );

  if (isLoaded && !isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  // Show loading state
  if (statsLoading || pointsLoading || receiptsLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <StarField />
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refetchStats(),
        refetchPoints(),
        refetchReceipts(),
      ]);
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Use real data from API
  const realStats = {
    receiptsCount: dashboardStats?.totalReceipts || 0,
    totalSpent: dashboardStats?.totalExpenses || 0,
    pointsBalance: points?.balance || 0,
    receiptsThisMonth: dashboardStats?.monthlyStats?.receipts || 0,
    monthChange: dashboardStats?.monthlyStats?.monthChange || 0,
  };

  // Get monthly spending data for chart
  const monthlySpendingData = dashboardStats?.monthlySpending || [];

  // Format currency with proper spacing and styling
  const formatCurrencyForStats = (amount: number) => {
    const formatted = formatCurrency(amount);
    // Split the currency symbol and number for better styling
    const parts = formatted.match(/^(€)\s*(.+)$/);
    return parts ? { symbol: parts[1], amount: parts[2] } : { symbol: '€', amount: amount.toFixed(2) };
  };

  const stats = [
    { 
      label: t.scannedReceipts, 
      value: realStats.receiptsCount.toString(), 
      icon: 'receipt', 
      gradient: '#3B82F6', 
      gradientFrom: '#3B82F6', 
      gradientTo: '#06B6D4',
      type: 'number'
    },
    { 
      label: t.totalExpenses, 
      value: formatCurrencyForStats(realStats.totalSpent), 
      icon: 'trending-up', 
      gradient: '#10B981', 
      gradientFrom: '#10B981', 
      gradientTo: '#059669',
      type: 'currency'
    },
    { 
      label: t.pointsBalance, 
      value: formatPoints(realStats.pointsBalance), 
      icon: 'wallet', 
      gradient: '#F59E0B', 
      gradientFrom: '#F59E0B', 
      gradientTo: '#F97316',
      type: 'points'
    },
    { 
      label: t.thisMonth, 
      value: realStats.receiptsThisMonth.toString(), 
      icon: 'trophy', 
      gradient: '#8B5CF6', 
      gradientFrom: '#8B5CF6', 
      gradientTo: '#EC4899', 
      change: realStats.monthChange,
      type: 'number'
    },
  ];

  // Use real receipts from API
  const displayReceipts = receipts.slice(0, 3).map(receipt => ({
    id: receipt.id,
    amount: receipt.amount,
    date: receipt.scannedAt,
    taxId: receipt.store,
    pointsEarned: receipt.points,
  }));

  const quickActions = [
    { icon: 'scan', title: t.scanReceipt, desc: t.collectPointsForPurchases, gradient: ['#6366F1', '#8B5CF6'], route: '/(dashboard)/scan' },
    { icon: 'pricetag', title: t.myVouchers, desc: t.viewPurchasedVouchers, gradient: ['#F59E0B', '#F97316'], route: '/(dashboard)/vouchers' },
    { icon: 'sparkles', title: t.buyVouchers, desc: t.redeemYourPoints, gradient: ['#8B5CF6', '#EC4899'], route: null },
    { icon: 'trending-up', title: t.pointsHistory, desc: t.seeAllTransactions, gradient: ['#10B981', '#059669'], route: '/(dashboard)/points' },
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <View style={styles.container}>
        <StarField />
        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing || silentRefreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        >
          {/* Hero Header */}
          <View style={styles.heroHeader}>
            <View style={styles.heroGradient} />
            <View style={styles.heroContainer}>
              <View style={styles.heroContent}>
                <View style={styles.welcomeRow}>
                  <View style={styles.welcomeDot} />
                  <Text style={styles.welcomeLabel}>{t.welcomeBack}</Text>
                </View>
                <Text style={styles.heroTitle}>
                  {user?.firstName ? `${t.hello}, ${user.firstName}!` : t.dashboard}
                </Text>
                <Text style={styles.heroSubtitle}>{t.overviewText}</Text>
              </View>
              <View style={styles.heroActions}>
                <TouchableOpacity style={styles.monthFilterButton}>
                  <Ionicons name="calendar" size={16} color={Colors.foreground} />
                  <Text style={styles.monthFilterText}>{t.thisMonthFilter}</Text>
                  <Ionicons name="chevron-down" size={12} color={Colors.foreground} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.scanHeaderButton} onPress={() => router.push('/(dashboard)/scan')}>
                  <Ionicons name="scan" size={16} color="#fff" />
                  <Text style={styles.scanHeaderButtonText}>{t.scanReceipt}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.content}>
            {/* Success Banner */}
            {showScanSuccess && (
              <View style={styles.successBanner}>
                <View style={styles.successIconContainer}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                </View>
                <View style={styles.successContent}>
                  <Text style={styles.successTitle}>Receipt Scanned Successfully!</Text>
                  <Text style={styles.successSubtitle}>Your points and data have been updated</Text>
                </View>
                <TouchableOpacity 
                  style={styles.successCloseButton}
                  onPress={() => setShowScanSuccess(false)}
                >
                  <Ionicons name="close" size={16} color="#10B981" />
                </TouchableOpacity>
              </View>
            )}

            {/* Stats Grid */}
            <View style={styles.statsGrid}>
              {stats.map((stat, index) => (
                <TouchableOpacity key={index} style={styles.statCard} activeOpacity={0.8}>
                  <View style={[styles.statGradientBlur, { backgroundColor: stat.gradientFrom }]} />
                  <View style={styles.statContent}>
                    <View style={styles.statHeader}>
                      <View style={[styles.statIconContainer, { backgroundColor: stat.gradientFrom }]}>
                        <Ionicons name={stat.icon as any} size={20} color="#fff" />
                      </View>
                      {stat.change !== undefined && (
                        <View style={[styles.changeBadge, stat.change >= 0 ? styles.positiveChange : styles.negativeChange]}>
                          <Ionicons name={stat.change >= 0 ? "arrow-up" : "arrow-down"} size={10} color={stat.change >= 0 ? "#10B981" : Colors.error} />
                          <Text style={[styles.changeText, stat.change >= 0 ? styles.positiveChangeText : styles.negativeChangeText]}>{Math.abs(stat.change)}%</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                    {stat.type === 'currency' ? (
                      <View style={styles.currencyContainer}>
                        <Text style={styles.currencySymbol}>{stat.value.symbol}</Text>
                        <Text style={styles.statValue}>{stat.value.amount}</Text>
                      </View>
                    ) : (
                      <Text style={styles.statValue}>{stat.value}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Spending Chart */}
            <View style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <View style={styles.chartHeaderLeft}>
                  <View style={styles.chartIconContainer}>
                    <Ionicons name="bar-chart" size={16} color={Colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.chartTitle}>{t.spendingOverview}</Text>
                    <Text style={styles.chartSubtitle}>{t.lastSixMonths}</Text>
                  </View>
                </View>
                {realStats.monthChange !== 0 && (
                  <View style={[
                    styles.trendBadge, 
                    realStats.monthChange >= 0 ? styles.positiveTrend : styles.negativeTrend
                  ]}>
                    <Ionicons 
                      name={realStats.monthChange >= 0 ? "trending-up" : "trending-down"} 
                      size={12} 
                      color={realStats.monthChange >= 0 ? "#10B981" : "#EF4444"} 
                    />
                    <Text style={[
                      styles.trendText,
                      realStats.monthChange >= 0 ? styles.positiveTrendText : styles.negativeTrendText
                    ]}>
                      {realStats.monthChange >= 0 ? '+' : ''}{Math.abs(realStats.monthChange)}%
                    </Text>
                  </View>
                )}
              </View>
              
              <View style={styles.chartStatsRow}>
                <View style={styles.chartStat}>
                  <Text style={styles.chartStatLabel}>{t.total}</Text>
                  <View style={styles.chartStatValueContainer}>
                    <Text style={styles.chartStatCurrency}>€</Text>
                    <Text style={styles.chartStatValue}>{formatCurrencyForStats(realStats.totalSpent).amount}</Text>
                  </View>
                </View>
                <View style={styles.chartStat}>
                  <Text style={styles.chartStatLabel}>{t.average}</Text>
                  <View style={styles.chartStatValueContainer}>
                    <Text style={styles.chartStatCurrency}>€</Text>
                    <Text style={styles.chartStatValue}>{(realStats.totalSpent / 6).toFixed(0)}</Text>
                  </View>
                </View>
              </View>

              {realStats.totalSpent === 0 ? (
                <View style={styles.emptyChart}>
                  <View style={styles.emptyChartIcon}>
                    <Ionicons name="bar-chart-outline" size={48} color={Colors.primary + '40'} />
                  </View>
                  <Text style={styles.emptyChartTitle}>{t.noReceiptsScanned}</Text>
                  <Text style={styles.emptyChartText}>{t.scanFirstReceiptToSeeData}</Text>
                </View>
              ) : (
                <View style={styles.chartContainer}>
                  <View style={styles.chartBarsContainer}>
                    {monthlySpendingData.length > 0 ? monthlySpendingData.map((monthData, index) => {
                      const maxAmount = Math.max(...monthlySpendingData.map(m => m.amount));
                      const height = maxAmount > 0 ? Math.max(15, (monthData.amount / maxAmount) * 85) : 20;
                      
                      return (
                        <View key={monthData.month} style={styles.chartBarWrapper}>
                          <View style={[styles.chartBarBackground, { height: 100 }]}>
                            <LinearGradient
                              colors={['#6366F1', '#8B5CF6']}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 0, y: 1 }}
                              style={[styles.chartBar, { height: `${height}%` }]}
                            />
                          </View>
                          <Text style={styles.chartLabel}>{monthData.month}</Text>
                        </View>
                      );
                    }) : ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun'].map((month, index) => {
                      // Fallback to mock data if no real monthly data available
                      const baseAmount = realStats.totalSpent / 6;
                      const variation = (Math.sin(index) + 1) * 0.3 + 0.4;
                      const monthAmount = baseAmount * variation;
                      const maxAmount = Math.max(...Array.from({length: 6}, (_, i) => baseAmount * ((Math.sin(i) + 1) * 0.3 + 0.4)));
                      const height = maxAmount > 0 ? Math.max(15, (monthAmount / maxAmount) * 85) : 20;
                      
                      return (
                        <View key={month} style={styles.chartBarWrapper}>
                          <View style={[styles.chartBarBackground, { height: 100 }]}>
                            <LinearGradient
                              colors={['#6366F1', '#8B5CF6']}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 0, y: 1 }}
                              style={[styles.chartBar, { height: `${height}%` }]}
                            />
                          </View>
                          <Text style={styles.chartLabel}>{month}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}
            </View>

            {/* Recent Receipts */}
            <View style={styles.receiptsCard}>
              <View style={styles.receiptsHeader}>
                <View style={styles.receiptsHeaderLeft}>
                  <View style={styles.receiptsIconContainer}>
                    <Ionicons name="receipt" size={16} color={Colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.receiptsTitle}>{t.latestReceipts}</Text>
                    <Text style={styles.receiptsSubtitle}>{t.yourNewestScans}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => router.push('/(dashboard)/points')} style={styles.viewAllButton}>
                  <Text style={styles.viewAllText}>{t.viewAll}</Text>
                  <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
                </TouchableOpacity>
              </View>

              {displayReceipts.length === 0 ? (
                <View style={styles.emptyReceipts}>
                  <View style={styles.emptyIcon}>
                    <Ionicons name="receipt-outline" size={32} color={Colors.primary} />
                  </View>
                  <Text style={styles.emptyTitle}>{t.noReceiptsYet}</Text>
                  <Text style={styles.emptyText}>{t.scanFirstReceipt}</Text>
                  <TouchableOpacity style={styles.scanEmptyButton} onPress={() => router.push('/(dashboard)/scan')}>
                    <Ionicons name="sparkles" size={16} color="#fff" />
                    <Text style={styles.scanEmptyButtonText}>{t.scanNow}</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.receiptsList}>
                  {displayReceipts.map((receipt, index) => (
                    <TouchableOpacity 
                      key={receipt.id} 
                      style={styles.receiptItem}
                      activeOpacity={0.7}
                      onPress={() => router.push('/(dashboard)/points')}
                    >
                      <View style={styles.receiptIconContainer}>
                        <Ionicons name="receipt" size={16} color={Colors.mutedForeground} />
                      </View>
                      <View style={styles.receiptContent}>
                        <View style={styles.receiptAmountRow}>
                          <Text style={styles.receiptAmount}>€{receipt.amount.toFixed(2)}</Text>
                          {index === 0 && (
                            <View style={styles.newBadge}>
                              <Text style={styles.newBadgeText}>{t.new}</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.receiptDate}>{formatDate(receipt.date)}</Text>
                        {receipt.taxId && <Text style={styles.receiptTaxId}>{receipt.taxId}</Text>}
                      </View>
                      <View style={styles.receiptPoints}>
                        <View style={styles.pointsRow}>
                          <Ionicons name="sparkles" size={12} color="#10B981" />
                          <Text style={styles.pointsValue}>+{receipt.pointsEarned}</Text>
                        </View>
                        <Text style={styles.pointsLabel}>{t.points}</Text>
                      </View>
                      <View style={styles.receiptArrow}>
                        <Ionicons name="chevron-forward" size={16} color={Colors.mutedForeground} />
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Quick Actions */}
            <Text style={styles.sectionTitle}>{t.quickAccess}</Text>
            <View style={styles.actionsGrid}>
              {quickActions.map((action, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.actionCard}
                  onPress={() => action.route ? router.push(action.route as any) : Alert.alert(t.soonAvailable, t.thisFunctionComingSoon)}
                >
                  <View style={[styles.actionIconContainer, { backgroundColor: action.gradient[0] }]}>
                    <Ionicons name={action.icon as any} size={24} color="#fff" />
                  </View>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionDesc}>{action.desc}</Text>
                  <View style={styles.actionArrow}>
                    <Ionicons name="chevron-forward" size={16} color={Colors.mutedForeground} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            {/* Error Display */}
            {statsError && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Error loading data: {statsError}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollView: { flex: 1 },
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 32, height: 32, borderRadius: 8, marginRight: 12 },
  headerTitleText: { fontSize: 18, fontWeight: '700', color: Colors.foreground },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  headerButton: { padding: 8 },

  heroHeader: { 
    position: 'relative', 
    overflow: 'hidden',
    borderBottomWidth: 1, 
    borderBottomColor: Colors.border + '4D',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  heroGradient: { position: 'absolute', inset: 0, backgroundColor: Colors.primary + '33' },
  heroContainer: { 
    flexDirection: 'column',
    gap: 16,
    zIndex: 1,
  },
  heroContent: { 
    flex: 1,
    alignItems: 'flex-start',
  },
  heroActions: { 
    flexDirection: 'row', 
    alignItems: 'stretch', 
    justifyContent: 'space-between',
    gap: 12,
  },
  welcomeRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    marginBottom: 12,
  },
  welcomeDot: { 
    width: 8, 
    height: 8, 
    borderRadius: 4, 
    backgroundColor: Colors.primary,
  },
  welcomeLabel: { 
    fontSize: 12, 
    color: Colors.mutedForeground, 
    fontWeight: '500',
  },
  heroTitle: { 
    fontSize: 28, 
    fontWeight: '700', 
    color: Colors.foreground, 
    marginBottom: 8,
    lineHeight: 34,
  },
  heroSubtitle: { 
    fontSize: 14, 
    color: Colors.mutedForeground,
    lineHeight: 20,
  },
  monthFilterButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
    gap: 6, 
    backgroundColor: Colors.card + '80', 
    paddingHorizontal: 12, 
    paddingVertical: 10, 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: Colors.border + '60',
    flex: 1,
  },
  monthFilterText: { 
    color: Colors.foreground, 
    fontSize: 12, 
    fontWeight: '500',
  },
  scanHeaderButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
    gap: 6, 
    backgroundColor: Colors.primary, 
    paddingHorizontal: 16, 
    paddingVertical: 10, 
    borderRadius: 10,
    flex: 1.2,
  },
  scanHeaderButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  content: { 
    padding: 16,
    paddingTop: 20,
  },

  statsGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 12, 
    marginBottom: 24,
    justifyContent: 'space-between',
  },
  statCard: { 
    width: '48%', 
    padding: 16, 
    borderRadius: 16, 
    backgroundColor: Colors.card + '80', 
    borderWidth: 1, 
    borderColor: Colors.border + '80', 
    position: 'relative', 
    overflow: 'hidden',
    minHeight: 120,
  },
  statGradientBlur: { position: 'absolute', top: -16, right: -16, width: 80, height: 80, borderRadius: 40, opacity: 0.1 },
  statContent: { position: 'relative' },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statIconContainer: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', transform: [{ scale: 1 }] },
  changeBadge: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  positiveChange: { backgroundColor: '#10B981' + '1A' },
  negativeChange: { backgroundColor: Colors.error + '1A' },
  changeText: { fontSize: 10, fontWeight: '600' },
  positiveChangeText: { color: '#10B981' },
  negativeChangeText: { color: Colors.error },
  statLabel: { fontSize: 12, color: Colors.mutedForeground, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: '700', color: Colors.foreground },
  currencyContainer: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  currencySymbol: { fontSize: 16, fontWeight: '600', color: Colors.mutedForeground, marginTop: 2 },

  receiptsCard: { borderRadius: 16, backgroundColor: Colors.card + '80', borderWidth: 1, borderColor: Colors.border + '80', marginBottom: 24, overflow: 'hidden' },
  receiptsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border + '4D' },
  receiptsHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  receiptsIconContainer: { width: 36, height: 36, borderRadius: 8, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center' },
  receiptsTitle: { fontSize: 14, fontWeight: '600', color: Colors.foreground },
  receiptsSubtitle: { fontSize: 12, color: Colors.mutedForeground },
  viewAllButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewAllText: { fontSize: 13, color: Colors.primary, fontWeight: '500' },

  emptyReceipts: { alignItems: 'center', padding: 32 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.foreground, marginBottom: 4 },
  emptyText: { fontSize: 13, color: Colors.mutedForeground, marginBottom: 16 },
  scanEmptyButton: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  scanEmptyButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  receiptsList: { padding: 16, gap: 12 },
  receiptItem: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: Colors.card + '80', borderRadius: 12, borderWidth: 1, borderColor: Colors.border + '4D', position: 'relative' },
  receiptIconContainer: { width: 36, height: 36, borderRadius: 8, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border + '80', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  receiptContent: { flex: 1 },
  receiptAmountRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  receiptAmount: { fontSize: 15, fontWeight: '600', color: Colors.foreground },
  newBadge: { backgroundColor: '#10B981' + '1A', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8 },
  newBadgeText: { fontSize: 10, fontWeight: '600', color: '#10B981' },
  receiptDate: { fontSize: 12, color: Colors.mutedForeground },
  receiptTaxId: { fontSize: 10, color: Colors.mutedForeground + '99', fontFamily: 'monospace', marginTop: 2 },
  receiptPoints: { alignItems: 'flex-end' },
  pointsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pointsValue: { fontSize: 13, fontWeight: '600', color: '#10B981' },
  pointsLabel: { fontSize: 10, color: Colors.mutedForeground },
  receiptArrow: { position: 'absolute', right: 12, top: '50%', transform: [{ translateY: -8 }], opacity: 0.6 },

  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.foreground, marginBottom: 16 },
  actionsGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 12,
    justifyContent: 'space-between',
  },
  actionCard: { 
    width: '48%', 
    padding: 16, 
    borderRadius: 16, 
    backgroundColor: Colors.card + '80', 
    borderWidth: 1, 
    borderColor: Colors.border + '80',
    minHeight: 120,
  },
  actionIconContainer: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  actionTitle: { fontSize: 14, fontWeight: '600', color: Colors.foreground, marginBottom: 4 },
  actionDesc: { fontSize: 12, color: Colors.mutedForeground },
  actionArrow: { position: 'absolute', top: 16, right: 16, opacity: 0 },

  // Chart styles
  chartCard: { 
    borderRadius: 16, 
    backgroundColor: Colors.card + '80', 
    borderWidth: 1, 
    borderColor: Colors.border + '80', 
    marginBottom: 24, 
    overflow: 'hidden' 
  },
  chartHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start', 
    padding: 16, 
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '4D',
  },
  chartHeaderLeft: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12,
    flex: 1,
  },
  chartIconContainer: { 
    width: 36, 
    height: 36, 
    borderRadius: 8, 
    backgroundColor: Colors.primary + '1A', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  chartTitle: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: Colors.foreground 
  },
  chartSubtitle: { 
    fontSize: 12, 
    color: Colors.mutedForeground 
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  positiveTrend: {
    backgroundColor: '#10B981' + '20',
  },
  negativeTrend: {
    backgroundColor: '#EF4444' + '20',
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  positiveTrendText: {
    color: '#10B981',
  },
  negativeTrendText: {
    color: '#EF4444',
  },
  chartStatsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 24,
  },
  chartStat: {
    flex: 1,
  },
  chartStatLabel: {
    fontSize: 12,
    color: Colors.mutedForeground,
    marginBottom: 4,
  },
  chartStatValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  chartStatCurrency: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.mutedForeground,
  },
  chartStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.foreground,
  },
  emptyChart: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 16,
  },
  emptyChartIcon: {
    marginBottom: 12,
  },
  emptyChartTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.mutedForeground,
    marginBottom: 4,
  },
  emptyChartText: {
    fontSize: 12,
    color: Colors.mutedForeground + '80',
    textAlign: 'center',
  },
  chartContainer: { 
    padding: 16,
    paddingTop: 8,
  },
  chartBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingBottom: 20,
  },
  chartBarWrapper: {
    alignItems: 'center',
    flex: 1,
    maxWidth: 40,
  },
  chartBarBackground: {
    width: 24,
    backgroundColor: Colors.border + '20',
    borderRadius: 4,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  chartBar: { 
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  chartLabel: { 
    fontSize: 10, 
    color: Colors.mutedForeground,
    textAlign: 'center',
  },

  // Success banner
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981' + '15',
    borderWidth: 1,
    borderColor: '#10B981' + '40',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  successIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#10B981' + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successContent: {
    flex: 1,
  },
  successTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
    marginBottom: 2,
  },
  successSubtitle: {
    fontSize: 12,
    color: '#10B981' + 'CC',
  },
  successCloseButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981' + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Loading and error states
  loadingContainer: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16, color: Colors.mutedForeground },
  errorContainer: { padding: 16, margin: 16, borderRadius: 12, backgroundColor: Colors.error + '1A', borderWidth: 1, borderColor: Colors.error + '4D' },
  errorText: { fontSize: 14, color: Colors.error, marginBottom: 12 },
  retryButton: { backgroundColor: Colors.error, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, alignSelf: 'flex-start' },
  retryButtonText: { color: '#fff', fontSize: 14, fontWeight: '500' },
});
