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

const steps = [
  {
    icon: 'bag',
    title: 'Bundle wählen',
    description: 'Wähle dein gewünschtes Gutschein-Bundle',
  },
  {
    icon: 'card',
    title: 'Sicher bezahlen',
    description: 'Bezahle sicher mit Stripe oder Punkten',
  },
  {
    icon: 'flash',
    title: 'Sofort erhalten',
    description: 'Erhalte sofortigen Zugang zu deinen Gutscheinen',
  },
  {
    icon: 'gift',
    title: 'Einlösen',
    description: 'Löse die Gutscheine bei unseren Partnern ein',
  },
];

export default function ShopScreen() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const { points, loading: pointsLoading, refetch: refetchPoints } = usePoints();

  if (isLoaded && !isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  const userPoints = points?.balance || 0;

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
        <Text style={styles.loadingText}>Loading shop...</Text>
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
            <Text style={styles.heroTitle}>Gutscheine kaufen</Text>
            <Text style={styles.heroSubtitle}>
              Kaufe unsere exklusiven Gutschein-Bundles und spare bei unseren Partnern.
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
            <Text style={styles.stepsTitle}>Wie funktioniert es?</Text>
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
              <Text style={styles.trustBadgeText}>Sichere Zahlung mit Stripe</Text>
            </View>
            <View style={styles.trustBadge}>
              <View style={styles.trustBadgeDot} />
              <Text style={styles.trustBadgeText}>Sofortige Zustellung</Text>
            </View>
            <View style={styles.trustBadge}>
              <View style={styles.trustBadgeDot} />
              <Text style={styles.trustBadgeText}>30 Tage Geld-zurück-Garantie</Text>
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

  heroHeader: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: Colors.border + '4D' },
  heroGradient: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(147, 51, 234, 0.5)', opacity: 0.5 },
  heroGradient2: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(99, 102, 241, 0.5)', opacity: 0.5 },
  heroContent: { alignItems: 'center', position: 'relative', zIndex: 1 },
  heroIconContainer: { marginBottom: 16 },
  heroIconGradient: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#6366F1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 8 },
  heroTitle: { fontSize: 24, fontWeight: '700', color: Colors.foreground, marginBottom: 8, textAlign: 'center' },
  heroSubtitle: { fontSize: 14, color: Colors.mutedForeground, textAlign: 'center' },

  content: { padding: 16 },
  pointsCard: { padding: 16, borderRadius: 16, marginBottom: 24, borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.3)' },
  pointsLabel: { fontSize: 12, color: Colors.mutedForeground, marginBottom: 4 },
  pointsValue: { fontSize: 24, fontWeight: '700', color: '#F59E0B', textAlign: 'center' },

  vouchersSection: { marginBottom: 24 },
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