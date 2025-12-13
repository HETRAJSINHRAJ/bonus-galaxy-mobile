import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, RefreshControl, Linking, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '@clerk/clerk-expo';
import { Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';
import { useVouchers } from '@/hooks/useData';



const BUNDLE_INFO: Record<string, { name: string; description: string; voucherCount: number; value: number }> = {
  'bundle-standard': { name: 'Standard Bundle', description: '10 Gutscheine von Top-Partnern', voucherCount: 10, value: 400 },
  'bundle-premium': { name: 'Premium Bundle', description: '10 Exklusive Gutscheine', voucherCount: 10, value: 800 },
  'bundle-deluxe': { name: 'Deluxe Bundle', description: '10 Premium Gutscheine', voucherCount: 10, value: 1200 },
};

export default function VouchersScreen() {
  const { isSignedIn, isLoaded } = useAuth();
  const { t } = useLanguage();
  const [refreshing, setRefreshing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Use real data hooks
  const { vouchers, loading: vouchersLoading, error: vouchersError, refetch: refetchVouchers } = useVouchers();

  if (isLoaded && !isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  // Show loading state
  if (vouchersLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <StarField />
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading vouchers...</Text>
      </View>
    );
  }

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refetchVouchers();
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const copyToClipboard = async (code: string, id: string) => {
    await Clipboard.setStringAsync(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openRedeemLink = () => {
    Linking.openURL('https://www.gutschein.at');
  };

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
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        >
          {/* Hero Header */}
          <View style={styles.heroHeader}>
            <View style={styles.heroGradient} />
            <View style={styles.heroGradient2} />
            <View style={styles.heroContent}>
              <View style={styles.heroBadge}>
                <Ionicons name="pricetag" size={14} color="#6366F1" />
                <Text style={styles.heroBadgeText}>{t.myVouchers}</Text>
              </View>
              <Text style={styles.heroTitle}>{t.yourVouchers}</Text>
              <Text style={styles.heroSubtitle}>{t.vouchersSubtitle}</Text>
            </View>
          </View>

          <View style={styles.content}>
            {vouchers.length === 0 ? (
              <View style={styles.emptyState}>
                <LinearGradient
                  colors={['#6366F1', '#8B5CF6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.emptyIcon}
                >
                  <Ionicons name="ticket" size={40} color="#fff" />
                </LinearGradient>
                <Text style={styles.emptyTitle}>{t.noVouchersYet}</Text>
                <Text style={styles.emptyText}>{t.noVouchersText}</Text>
                <LinearGradient
                  colors={['#6366F1', '#8B5CF6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.shopButton}
                >
                  <TouchableOpacity onPress={() => Alert.alert('Shop', t.shopFunction)} style={styles.shopButtonContent}>
                    <Ionicons name="bag" size={16} color="#fff" />
                    <Text style={styles.shopButtonText}>{t.toShop}</Text>
                  </TouchableOpacity>
                </LinearGradient>
              </View>
            ) : (
              <>
                <View style={styles.countRow}>
                  <Text style={styles.countText}>
                    {t.youHave} <Text style={styles.countHighlight}>{vouchers.length}</Text> {vouchers.length === 1 ? t.voucher : t.vouchers2}
                  </Text>
                  <LinearGradient
                    colors={['#6366F1', '#8B5CF6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.moreButton}
                  >
                    <TouchableOpacity onPress={() => Alert.alert('Shop', t.shopFunction)} style={styles.moreButtonContent}>
                      <Text style={styles.moreButtonText}>{t.buyMore}</Text>
                      <Ionicons name="arrow-forward" size={14} color="#fff" />
                    </TouchableOpacity>
                  </LinearGradient>
                </View>

                <View style={styles.vouchersList}>
                  {vouchers.map((voucher) => {
                    const bundleInfo = BUNDLE_INFO[voucher.voucherId] || {
                      name: 'Gutschein Bundle',
                      description: 'Gutscheine',
                      voucherCount: 10,
                      value: voucher.amount,
                    };
                    const code = voucher.code.toUpperCase();

                    return (
                      <TouchableOpacity key={voucher.id} style={styles.voucherCard} activeOpacity={0.7}>
                        {/* Header */}
                        <View style={styles.voucherHeader}>
                          <LinearGradient
                            colors={['#6366F1', '#8B5CF6']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.voucherIconGradient}
                          >
                            <Ionicons name="gift" size={24} color="#fff" />
                          </LinearGradient>
                          <View style={styles.voucherInfo}>
                            <View style={styles.voucherTitleRow}>
                              <Text style={styles.voucherName}>{bundleInfo.name}</Text>
                              <LinearGradient
                                colors={['#10B981', '#059669']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.activeBadgeGradient}
                              >
                                <Text style={styles.activeBadgeText}>{t.active}</Text>
                              </LinearGradient>
                            </View>
                            <Text style={styles.voucherDesc}>{bundleInfo.description}</Text>
                          </View>
                        </View>

                        {/* Details */}
                        <View style={styles.voucherDetails}>
                          <View style={styles.detailItem}>
                            <Ionicons name="calendar-outline" size={14} color={Colors.mutedForeground} />
                            <Text style={styles.detailText}>{t.purchasedOn} {formatDate(voucher.purchasedAt)}</Text>
                          </View>
                          <View style={styles.detailItem}>
                            <Ionicons name="wallet" size={14} color="#F59E0B" />
                            <Text style={styles.detailText}>{t.paidWithPoints}</Text>
                          </View>
                        </View>

                        {/* Code Display */}
                        <LinearGradient
                          colors={['#F59E0B', '#D97706']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.codeContainer}
                        >
                          <View style={styles.codeContent}>
                            <Text style={styles.codeLabel}>{t.voucherCode}</Text>
                            <Text style={styles.codeValue}>{code}</Text>
                            <Text style={styles.codeInfo}>{t.value}: €{bundleInfo.value} • {bundleInfo.voucherCount} {t.vouchers2}</Text>
                          </View>
                          <TouchableOpacity 
                            style={[styles.copyButton, copiedId === voucher.id && styles.copiedButton]} 
                            onPress={() => copyToClipboard(code, voucher.id)}
                          >
                            <Ionicons name={copiedId === voucher.id ? "checkmark" : "copy-outline"} size={16} color={copiedId === voucher.id ? "#10B981" : "#fff"} />
                            <Text style={[styles.copyButtonText, copiedId === voucher.id && styles.copiedButtonText]}>
                              {copiedId === voucher.id ? t.copied : t.copy}
                            </Text>
                          </TouchableOpacity>
                        </LinearGradient>

                        {/* Actions */}
                        <LinearGradient
                          colors={['#6366F1', '#8B5CF6']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.redeemButton}
                        >
                          <TouchableOpacity onPress={openRedeemLink} style={styles.redeemButtonContent}>
                            <Ionicons name="open-outline" size={16} color="#fff" />
                            <Text style={styles.redeemButtonText}>{t.redeem}</Text>
                          </TouchableOpacity>
                        </LinearGradient>

                        {/* Instructions */}
                        <View style={styles.instructions}>
                          <Text style={styles.instructionsText}>
                            💡 <Text style={styles.instructionsBold}>{t.howToRedeem}</Text> {t.redeemInstructions}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {/* Error Display */}
            {vouchersError && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Error loading vouchers: {vouchersError}</Text>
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
  heroGradient: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#F59E0B', opacity: 0.1 },
  heroGradient2: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#F97316', opacity: 0.05 },
  heroContent: { alignItems: 'center', zIndex: 1 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F59E0B' + '1A', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#F59E0B' + '4D', marginBottom: 12 },
  heroBadgeText: { fontSize: 12, fontWeight: '600', color: '#F59E0B' },
  heroTitle: { fontSize: 24, fontWeight: '700', color: Colors.foreground, marginBottom: 8 },
  heroSubtitle: { fontSize: 14, color: Colors.mutedForeground, textAlign: 'center' },

  content: { padding: 16 },

  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: Colors.foreground, marginBottom: 8 },
  emptyText: { fontSize: 14, color: Colors.mutedForeground, textAlign: 'center', marginBottom: 24, paddingHorizontal: 32 },
  shopButton: { borderRadius: 12, overflow: 'hidden' },
  shopButtonContent: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 24, paddingVertical: 14 },
  shopButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  countText: { fontSize: 14, color: Colors.mutedForeground },
  countHighlight: { color: Colors.foreground, fontWeight: '600' },
  moreButton: { borderRadius: 8, overflow: 'hidden' },
  moreButtonContent: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8 },
  moreButtonText: { fontSize: 13, color: '#fff', fontWeight: '500' },

  vouchersList: { gap: 16 },
  voucherCard: { padding: 20, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)' as any },

  voucherHeader: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  voucherIconGradient: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  voucherInfo: { flex: 1 },
  voucherTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  voucherName: { fontSize: 16, fontWeight: '600', color: Colors.foreground },
  activeBadgeGradient: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  activeBadgeText: { fontSize: 10, fontWeight: '600', color: '#fff' },
  voucherDesc: { fontSize: 13, color: Colors.mutedForeground },

  voucherDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 16 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { fontSize: 13, color: Colors.mutedForeground },

  codeContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 12, marginBottom: 12 },
  codeContent: { flex: 1 },
  codeLabel: { fontSize: 11, color: Colors.mutedForeground, marginBottom: 4 },
  codeValue: { fontSize: 16, fontWeight: '700', color: '#fff', fontFamily: 'monospace', letterSpacing: 1, marginBottom: 4 },
  codeInfo: { fontSize: 11, color: 'rgba(255, 255, 255, 0.7)' },
  copyButton: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255, 255, 255, 0.1)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)' },
  copiedButton: { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.2)' },
  copyButtonText: { fontSize: 13, fontWeight: '500', color: '#fff' },
  copiedButtonText: { color: '#10B981' },

  redeemButton: { borderRadius: 8, marginBottom: 12, overflow: 'hidden' },
  redeemButtonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12 },
  redeemButtonText: { fontSize: 14, fontWeight: '500', color: '#fff' },

  instructions: { paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.border + '4D' },
  instructionsText: { fontSize: 12, color: Colors.mutedForeground, lineHeight: 18 },
  instructionsBold: { fontWeight: '600', color: Colors.foreground },

  // Loading and error states
  loadingContainer: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16, color: Colors.mutedForeground },
  errorContainer: { padding: 16, margin: 16, borderRadius: 12, backgroundColor: Colors.error + '1A', borderWidth: 1, borderColor: Colors.error + '4D' },
  errorText: { fontSize: 14, color: Colors.error, marginBottom: 12 },
  retryButton: { backgroundColor: Colors.error, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, alignSelf: 'flex-start' },
  retryButtonText: { color: '#fff', fontSize: 14, fontWeight: '500' },
});
