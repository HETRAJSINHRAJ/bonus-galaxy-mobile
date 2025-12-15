// Shop screen imports
import { ScrollView, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '@clerk/clerk-expo';
import { useRouter, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { usePoints } from '@/hooks/useData';
import { VoucherCard } from '@/components/shop/VoucherCard';
import { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

const voucherBundles = [
  {
    id: 'bundle-standard',
    name: 'Standard Bundle',
    description: '10 Gutscheine im Gesamtwert von €400 von gutschein.at',
    price: 40,
    value: 400,
    pointsCost: 4000,
    voucherCount: 10,
    paymentMethod: 'cash' as const,
    features: [
      '10 Gutscheine von Top-Partnern',
      'Sofortige digitale Zustellung',
      'Bis zu 30% Rabatt',
      'Unbegrenzt gültig',
    ],
  },
  {
    id: 'bundle-premium',
    name: 'Premium Bundle',
    description: '10 Exklusive Gutscheine im Wert von €800 inkl. Bonuspunkte',
    price: 75,
    value: 800,
    pointsCost: 7500,
    voucherCount: 10,
    paymentMethod: 'points' as const,
    features: [
      'Alle Standard-Vorteile',
      '+ 5000 Bonuspunkte',
      'Exklusive Partner-Angebote',
      'Priority Support',
    ],
    popular: true,
  },
  {
    id: 'bundle-deluxe',
    name: 'Deluxe Bundle',
    description: '10 Premium Gutscheine im Wert von €1200 mit Extra-Rewards',
    price: 100,
    value: 1200,
    pointsCost: 10000,
    voucherCount: 10,
    paymentMethod: 'cash' as const,
    features: [
      'Alle Premium-Vorteile',
      '+ 10000 Bonuspunkte',
      'Zugang zu VIP-Angeboten',
      'Persönlicher Account-Manager',
    ],
  },
];

// Steps will be created inside component to use translations

export default function ShopScreen() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const { points, loading: pointsLoading, refetch: refetchPoints } = usePoints();

  if (isLoaded && !isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  const userPoints = points?.balance || 0;

  const steps = [
    {
      icon: 'bag',
      title: t.chooseBundle,
      description: t.chooseBundleDesc,
    },
    {
      icon: 'card',
      title: t.securePayment,
      description: t.securePaymentDesc,
    },
    {
      icon: 'flash',
      title: t.instantDelivery,
      description: t.instantDeliveryDesc,
    },
    {
      icon: 'gift',
      title: t.redeemVouchers,
      description: t.redeemVouchersDesc,
    },
  ];

  const handlePurchaseSuccess = async (paymentMethod: 'stripe' | 'points') => {
    // Refresh points after purchase
    await refetchPoints();
    
    // Navigate to success page
    router.push(`/(dashboard)/shop/success?payment=${paymentMethod}`);
  };

  if (pointsLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <StarField />
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>{t.loading}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StarField />
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Header */}
        <View style={styles.heroHeader}>
          <View style={styles.heroGradient} />
          <View style={styles.heroGradient2} />
          <View style={styles.heroContent}>
            <View style={styles.heroIconContainer}>
              <LinearGradient
                colors={['#6366F1', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroIconGradient}
              >
                <Ionicons name="sparkles" size={32} color="#fff" />
              </LinearGradient>
            </View>
            <Text style={styles.heroTitle}>{t.shopTitle}</Text>
            <Text style={styles.heroSubtitle}>
              {t.shopSubtitle}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* User Points Display */}
          <LinearGradient
            colors={['rgba(245, 158, 11, 0.2)', 'rgba(251, 146, 60, 0.2)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.pointsCard}
          >
            <Text style={styles.pointsLabel}>{t.yourAvailablePoints}</Text>
            <Text style={styles.pointsValue}>{userPoints.toLocaleString()}</Text>
          </LinearGradient>

          {/* Voucher Cards */}
          <View style={styles.vouchersSection}>
            {voucherBundles.map((bundle) => (
              <VoucherCard 
                key={bundle.id} 
                bundle={bundle} 
                userPoints={userPoints}
                onPurchaseSuccess={handlePurchaseSuccess}
              />
            ))}
          </View>

          {/* How it works */}
          <View style={styles.stepsSection}>
            <Text style={styles.stepsTitle}>{t.howItWorks}</Text>
            <View style={styles.stepsGrid}>
              {steps.map((step, index) => (
                <View key={index} style={styles.stepItem}>
                  <LinearGradient
                    colors={['#6366F1', '#8B5CF6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.stepIconGradient}
                  >
                    <Ionicons name={step.icon as any} size={24} color="#fff" />
                  </LinearGradient>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepDesc}>{step.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Trust badges */}
          <View style={styles.trustBadges}>
            <View style={styles.trustBadge}>
              <View style={styles.trustBadgeDot} />
              <Text style={styles.trustBadgeText}>{t.secureStripePayment}</Text>
            </View>
            <View style={styles.trustBadge}>
              <View style={styles.trustBadgeDot} />
              <Text style={styles.trustBadgeText}>{t.instantDeliveryBadge}</Text>
            </View>
            <View style={styles.trustBadge}>
              <View style={styles.trustBadgeDot} />
              <Text style={styles.trustBadgeText}>{t.moneyBackGuarantee}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollView: { flex: 1 },
  loadingContainer: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16, color: Colors.mutedForeground },

  heroHeader: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: Colors.border + '4D' },
  heroGradient: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(147, 51, 234, 0.5)', opacity: 0.5 },
  heroGradient2: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(99, 102, 241, 0.5)', opacity: 0.5 },
  heroContent: { alignItems: 'center', position: 'relative', zIndex: 1 },
  heroIconContainer: { marginBottom: 16 },
  heroIconGradient: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#6366F1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 8 },
  heroTitle: { fontSize: 28, fontWeight: '800', color: Colors.foreground, marginBottom: 12, textAlign: 'center', letterSpacing: -0.5 },
  heroSubtitle: { fontSize: 16, color: Colors.mutedForeground, textAlign: 'center', lineHeight: 24, opacity: 0.8 },

  content: { padding: 20 },
  pointsCard: { 
    padding: 20, 
    borderRadius: 20, 
    marginBottom: 32, 
    borderWidth: 1, 
    borderColor: 'rgba(245, 158, 11, 0.3)',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
  },
  pointsLabel: { 
    fontSize: 14, 
    color: Colors.mutedForeground, 
    marginBottom: 8, 
    textAlign: 'center',
    fontWeight: '500',
  },
  pointsValue: { 
    fontSize: 28, 
    fontWeight: '800', 
    color: '#F59E0B', 
    textAlign: 'center',
    letterSpacing: -0.5,
  },

  vouchersSection: { marginBottom: 32 },
  stepsSection: { padding: 20, borderRadius: 20, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', marginBottom: 24 },
  stepsTitle: { fontSize: 18, fontWeight: '600', color: Colors.foreground, marginBottom: 16, textAlign: 'center' },
  stepsGrid: { gap: 12 },
  stepItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  stepIconGradient: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', shadowColor: '#6366F1', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 4 },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: 14, fontWeight: '600', color: Colors.foreground, marginBottom: 2 },
  stepDesc: { fontSize: 12, color: Colors.mutedForeground },

  trustBadges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  trustBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255, 255, 255, 0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  trustBadgeDot: { width: 6, height: 6, backgroundColor: '#10B981', borderRadius: 3 },
  trustBadgeText: { fontSize: 11, color: Colors.mutedForeground },
});