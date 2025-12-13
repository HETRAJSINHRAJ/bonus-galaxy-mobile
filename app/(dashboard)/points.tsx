import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useAuth } from '@clerk/clerk-expo';
import { useRouter, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';
import { usePoints, useTransactions } from '@/hooks/useData';
import { formatPoints, formatDateTime } from '@/lib/utils';

type Transaction = {
  id: string;
  type: 'earn' | 'spend' | 'win';
  amount: number;
  description: string;
  createdAt: string;
};



export default function PointsScreen() {
  const { isSignedIn, isLoaded } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  // Use real data hooks
  const { points, loading: pointsLoading, error: pointsError, refetch: refetchPoints } = usePoints();
  const { transactions, loading: transactionsLoading, error: transactionsError, refetch: refetchTransactions } = useTransactions();

  if (isLoaded && !isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  // Show loading state
  if (pointsLoading || transactionsLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <StarField />
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading points...</Text>
      </View>
    );
  }

  const totalPoints = points?.balance || 0;
  const earnedPoints = points?.earned || 0;
  const spentPoints = points?.spent || 0;

  const earnMethods = [
    { icon: 'scan', text: t.scanReceiptsEarn },
    { icon: 'game-controller', text: t.playArcadeGames },
    { icon: 'bag', text: t.buyPremiumBundles },
  ];

  const stats = [
    { label: t.currentBalance, value: formatPoints(totalPoints), icon: 'wallet', gradient: 'from-indigo-500 to-purple-500', bgColor: 'bg-indigo-500/20', gradientFrom: '#6366F1', gradientTo: '#8B5CF6' },
    { label: t.earned, value: formatPoints(earnedPoints), icon: 'trending-up', gradient: 'from-emerald-500 to-green-500', bgColor: 'bg-emerald-500/20', gradientFrom: '#10B981', gradientTo: '#059669' },
    { label: t.spent, value: formatPoints(spentPoints), icon: 'trending-down', gradient: 'from-red-500 to-orange-500', bgColor: 'bg-red-500/20', gradientFrom: '#EF4444', gradientTo: '#F97316' },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refetchPoints(),
        refetchTransactions(),
      ]);
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'earn': return t.earnedType;
      case 'spend': return t.spentType;
      case 'win': return t.winType;
      default: return type;
    }
  };

  return (
    <View style={styles.container}>
        <StarField />
        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        >
          {/* Hero Header */}
          <View style={styles.heroHeader}>
            <View style={styles.heroGradient} />
            <View style={styles.heroGradient2} />
            <View style={styles.heroContent}>
              <View style={styles.heroBadge}>
                <Ionicons name="wallet" size={14} color="#6366F1" />
                <Text style={styles.heroBadgeText}>{t.myPoints}</Text>
              </View>
              <Text style={styles.heroTitle}>{t.pointsOverview}</Text>
              <Text style={styles.heroSubtitle}>{t.pointsOverview}</Text>
            </View>
          </View>

          <View style={styles.content}>
            {/* Stats Grid */}
            <View style={styles.statsGrid}>
              {stats.map((stat, index) => (
                <TouchableOpacity key={index} style={styles.statCard} activeOpacity={0.8}>
                  <View style={styles.statContent}>
                    <View style={styles.statHeader}>
                      <Text style={styles.statLabel}>{stat.label}</Text>
                      <View style={[styles.statIconContainer, { backgroundColor: stat.gradientFrom + '33' }]}>
                        <Ionicons name={stat.icon as any} size={20} color={stat.gradientFrom} />
                      </View>
                    </View>
                    <Text style={styles.statValue}>{stat.value}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Transaction History */}
            <View style={styles.transactionsCard}>
              <View style={styles.transactionsHeader}>
                <View style={styles.transactionsHeaderLeft}>
                  <View style={styles.transactionsIconContainer}>
                    <Ionicons name="sparkles" size={16} color={Colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.transactionsTitle}>{t.transactionHistory}</Text>
                    <Text style={styles.transactionsSubtitle}>{t.allYourActivities}</Text>
                  </View>
                </View>
              </View>
              
              {transactions.length === 0 ? (
                <View style={styles.emptyState}>
                  <View style={styles.emptyIcon}>
                    <Ionicons name="wallet" size={32} color={Colors.primary} />
                  </View>
                  <Text style={styles.emptyTitle}>{t.noTransactionsYet}</Text>
                  <Text style={styles.emptyText}>Scanne deine erste Rechnung!</Text>
                  <TouchableOpacity style={styles.scanButton} onPress={() => router.push('/(dashboard)/scan')}>
                    <Ionicons name="sparkles" size={16} color="#fff" />
                    <Text style={styles.scanButtonText}>{t.scanFirstReceiptPoints}</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.transactionsList}>
                  {transactions.map((transaction) => (
                    <View key={transaction.id} style={styles.transactionItem}>
                      <View style={styles.transactionIconContainer}>
                        <Ionicons 
                          name={transaction.type === 'earn' ? 'add-circle' : transaction.type === 'spend' ? 'remove-circle' : 'trophy'} 
                          size={16} 
                          color={transaction.amount > 0 ? '#10B981' : '#EF4444'} 
                        />
                      </View>
                      <View style={styles.transactionContent}>
                        <View style={styles.transactionBadgeRow}>
                          <View style={[
                            styles.transactionBadge,
                            transaction.amount > 0 ? styles.earnBadge : styles.spendBadge
                          ]}>
                            <Text style={[
                              styles.transactionBadgeText,
                              transaction.amount > 0 ? styles.earnBadgeText : styles.spendBadgeText
                            ]}>
                              {getTypeLabel(transaction.type)}
                            </Text>
                          </View>
                          <Text style={styles.transactionDate}>{formatDate(transaction.createdAt)}</Text>
                        </View>
                        <Text style={styles.transactionDesc}>{transaction.description || t.receiptScanned}</Text>
                      </View>
                      <Text style={[
                        styles.transactionAmount,
                        transaction.amount > 0 ? styles.positiveAmount : styles.negativeAmount
                      ]}>
                        {transaction.amount > 0 ? '+' : ''}{formatPoints(Math.abs(transaction.amount))}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* How to earn more */}
            <View style={styles.earnCard}>
              <View style={styles.earnHeader}>
                <Ionicons name="trending-up" size={20} color={Colors.primary} />
                <Text style={styles.earnTitle}>{t.howToEarnMore}</Text>
              </View>
              <View style={styles.earnMethods}>
                {earnMethods.map((method, index) => (
                  <View key={index} style={styles.earnMethod}>
                    <View style={styles.earnMethodIcon}>
                      <Ionicons name={method.icon as any} size={20} color={Colors.primary} />
                    </View>
                    <Text style={styles.earnMethodText}>{method.text}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Error Display */}
          {(pointsError || transactionsError) && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>
                Error loading data: {pointsError || transactionsError}
              </Text>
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
  headerButton: { padding: 8 },

  heroHeader: { position: 'relative', alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: Colors.border + '4D' },
  heroGradient: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#6366F1', opacity: 0.1 },
  heroGradient2: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#8B5CF6', opacity: 0.05 },
  heroContent: { alignItems: 'center', zIndex: 1 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primary + '1A', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: Colors.primary + '4D', marginBottom: 12 },
  heroBadgeText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  heroTitle: { fontSize: 24, fontWeight: '700', color: Colors.foreground, marginBottom: 8 },
  heroSubtitle: { fontSize: 14, color: Colors.mutedForeground, textAlign: 'center' },

  content: { padding: 16, gap: 16 },

  statsGrid: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, padding: 16, borderRadius: 16, backgroundColor: Colors.card + '80', borderWidth: 1, borderColor: Colors.border + '80' },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statLabel: { fontSize: 11, color: Colors.mutedForeground, fontWeight: '500' },
  statIconContainer: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '700', color: Colors.foreground },

  transactionsCard: { padding: 20, borderRadius: 16, backgroundColor: Colors.card + '80', borderWidth: 1, borderColor: Colors.border + '80' },
  transactionsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  transactionsTitle: { fontSize: 18, fontWeight: '600', color: Colors.foreground },

  emptyState: { alignItems: 'center', paddingVertical: 32 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.foreground, marginBottom: 4 },
  emptyText: { fontSize: 13, color: Colors.mutedForeground, marginBottom: 16 },
  scanButton: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  scanButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  transactionsCard: { borderRadius: 16, backgroundColor: Colors.card + '80', borderWidth: 1, borderColor: Colors.border + '80', marginBottom: 24, overflow: 'hidden' },
  transactionsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border + '4D' },
  transactionsHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  transactionsIconContainer: { width: 36, height: 36, borderRadius: 8, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center' },
  transactionsTitle: { fontSize: 14, fontWeight: '600', color: Colors.foreground },
  transactionsSubtitle: { fontSize: 12, color: Colors.mutedForeground },
  transactionsList: { padding: 16, gap: 12 },
  transactionItem: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: Colors.card + '80', borderRadius: 12, borderWidth: 1, borderColor: Colors.border + '4D' },
  transactionIconContainer: { width: 36, height: 36, borderRadius: 8, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border + '80', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  transactionContent: { flex: 1 },
  transactionBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  transactionBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, borderWidth: 1 },
  earnBadge: { backgroundColor: '#10B981' + '1A', borderColor: '#10B981' + '4D' },
  spendBadge: { backgroundColor: Colors.error + '1A', borderColor: Colors.error + '4D' },
  transactionBadgeText: { fontSize: 10, fontWeight: '600' },
  earnBadgeText: { color: '#10B981' },
  spendBadgeText: { color: Colors.error },
  transactionDate: { fontSize: 11, color: Colors.mutedForeground },
  transactionDesc: { fontSize: 13, color: Colors.mutedForeground },
  transactionAmount: { fontSize: 16, fontWeight: '700' },
  positiveAmount: { color: '#10B981' },
  negativeAmount: { color: Colors.error },

  earnCard: { padding: 20, borderRadius: 16, backgroundColor: Colors.primary + '1A', borderWidth: 1, borderColor: Colors.primary + '4D' },
  earnHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  earnTitle: { fontSize: 16, fontWeight: '600', color: Colors.foreground },
  earnMethods: { gap: 12 },
  earnMethod: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  earnMethodIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: Colors.card + '80', borderWidth: 1, borderColor: Colors.border + '80', justifyContent: 'center', alignItems: 'center' },
  earnMethodText: { flex: 1, fontSize: 13, color: Colors.mutedForeground },

  // Loading and error states
  loadingContainer: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16, color: Colors.mutedForeground },
  errorContainer: { padding: 16, margin: 16, borderRadius: 12, backgroundColor: Colors.error + '1A', borderWidth: 1, borderColor: Colors.error + '4D' },
  errorText: { fontSize: 14, color: Colors.error, marginBottom: 12 },
  retryButton: { backgroundColor: Colors.error, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, alignSelf: 'flex-start' },
  retryButtonText: { color: '#fff', fontSize: 14, fontWeight: '500' },


});
