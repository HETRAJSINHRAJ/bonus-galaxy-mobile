import { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

interface Bundle {
  id: string;
  name: string;
  description: string;
  price: number;
  value: number;
  features: string[];
  popular?: boolean;
  pointsCost?: number;
  voucherCount?: number;
  paymentMethod?: 'cash' | 'points';
}

interface VoucherCardProps {
  bundle: Bundle;
  userPoints?: number;
  onPurchaseSuccess: (paymentMethod: 'stripe' | 'points') => void;
}

export function VoucherCard({ bundle, userPoints = 0, onPurchaseSuccess }: VoucherCardProps) {
  const [loading, setLoading] = useState(false);
  const [loadingPoints, setLoadingPoints] = useState(false);
  const isNavigatingRef = useRef(false);

  const handleStripePurchase = async () => {
    if (isNavigatingRef.current) return;
    
    setLoading(true);
    
    try {
      // For mobile, we'll use a different approach than web
      // We'll call our API endpoint that handles Stripe checkout
      const response = await fetch('https://api.bonus-galaxy.com/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bundleId: bundle.id,
          price: bundle.price,
          name: bundle.name,
          platform: 'mobile',
        }),
      });

      const data = await response.json();
      
      if (data.url) {
        // For mobile, we'll open the Stripe checkout URL in a webview
        // or redirect to a mobile-optimized checkout page
        isNavigatingRef.current = true;
        
        // In a real implementation, you would:
        // 1. Use Expo WebBrowser to open the Stripe checkout URL
        // 2. Handle the redirect back to the app after payment
        // 3. For now, we'll simulate success
        
        Alert.alert(
          'Stripe Checkout',
          'In der echten App würde der Stripe-Checkout geöffnet. Für die Demo wird der Kauf als erfolgreich betrachtet.',
          [
            {
              text: 'OK',
              onPress: () => onPurchaseSuccess('stripe'),
            },
          ]
        );
      } else {
        Alert.alert('Fehler', 'Die Zahlungsseite konnte nicht geladen werden.');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Fehler', 'Keine Verbindung möglich. Bitte überprüfen Sie Ihre Internetverbindung.');
      if (!isNavigatingRef.current) {
        setLoading(false);
      }
    }
  };

  const handlePointsPurchase = async () => {
    if (isNavigatingRef.current) return;
    
    if (userPoints < bundle.pointsCost!) {
      Alert.alert('Nicht genügend Punkte', 'Sammeln Sie mehr Punkte durch das Scannen von Belegen.');
      return;
    }
    
    setLoadingPoints(true);
    
    try {
      const response = await fetch('https://api.bonus-galaxy.com/api/vouchers/purchase-with-points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bundleId: bundle.id,
          pointsCost: bundle.pointsCost,
          voucherCount: bundle.voucherCount || 10,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        isNavigatingRef.current = true;
        onPurchaseSuccess('points');
      } else {
        Alert.alert('Fehler', data.error || 'Nicht genügend Punkte verfügbar.');
        setLoadingPoints(false);
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Fehler', 'Keine Verbindung möglich. Bitte überprüfen Sie Ihre Internetverbindung.');
      if (!isNavigatingRef.current) {
        setLoadingPoints(false);
      }
    }
  };

  const savings = bundle.value - bundle.price;
  const savingsPercent = Math.round((savings / bundle.value) * 100);

  return (
    <View 
      style={[
        styles.card,
        bundle.popular ? styles.popularCard : styles.normalCard,
      ]}
    >
      {bundle.popular && (
        <View style={styles.popularBadge}>
          <Ionicons name="sparkles" size={12} color="#fff" />
          <Text style={styles.popularBadgeText}>Beliebteste Wahl</Text>
        </View>
      )}
      
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{bundle.name}</Text>
          <Text style={styles.description}>{bundle.description}</Text>
        </View>

        {/* Pricing */}
        <View style={styles.pricing}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>€{bundle.price}</Text>
            <Text style={styles.originalPrice}>€{bundle.value}</Text>
          </View>
          <View style={styles.savingsRow}>
            <View style={styles.savingsBadge}>
              <Text style={styles.savingsText}>Spare €{savings}</Text>
            </View>
            <Text style={styles.savingsPercent}>({savingsPercent}% Rabatt)</Text>
          </View>
        </View>

        {/* Features */}
        <View style={styles.features}>
          {bundle.features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <Ionicons name="checkmark" size={12} color="#10B981" />
              </View>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Payment Options */}
      <View style={styles.paymentSection}>
        {/* Show Stripe Payment ONLY if paymentMethod is 'cash' or not specified */}
        {(!bundle.paymentMethod || bundle.paymentMethod === 'cash') && (
          <TouchableOpacity
            style={[
              styles.paymentButton,
              bundle.popular ? styles.stripeButtonPopular : styles.stripeButtonNormal,
            ]}
            onPress={handleStripePurchase}
            disabled={loading || loadingPoints}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="card" size={16} color="#fff" />
                <Text style={styles.paymentButtonText}>Mit Karte kaufen - €{bundle.price}</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {/* Show Points Payment ONLY if paymentMethod is 'points' */}
        {bundle.paymentMethod === 'points' && bundle.pointsCost && (
          <>
            <TouchableOpacity
              style={[
                styles.paymentButton,
                styles.pointsButton,
                userPoints < bundle.pointsCost && styles.pointsButtonDisabled,
              ]}
              onPress={handlePointsPurchase}
              disabled={loading || loadingPoints || userPoints < bundle.pointsCost}
            >
              {loadingPoints ? (
                <ActivityIndicator size="small" color="#F59E0B" />
              ) : (
                <>
                  <Ionicons name="star" size={16} color="#F59E0B" />
                  <Text style={styles.pointsButtonText}>
                    Mit Punkten kaufen - {bundle.pointsCost.toLocaleString()} Punkte
                  </Text>
                </>
              )}
            </TouchableOpacity>
            
            {userPoints < bundle.pointsCost && (
              <Text style={styles.insufficientPointsText}>
                Nicht genügend Punkte (Du hast: {userPoints.toLocaleString()})
              </Text>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  normalCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  popularCard: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderColor: 'rgba(99, 102, 241, 0.5)',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    left: '50%',
    transform: [{ translateX: -50 }],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  popularBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  content: {
    marginBottom: 16,
  },
  header: {
    marginBottom: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.foreground,
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    color: Colors.mutedForeground,
  },
  pricing: {
    marginBottom: 16,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 4,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.foreground,
  },
  originalPrice: {
    fontSize: 16,
    color: Colors.mutedForeground,
    textDecorationLine: 'line-through',
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  savingsBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  savingsText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '600',
  },
  savingsPercent: {
    fontSize: 12,
    color: Colors.mutedForeground,
  },
  features: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  featureIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  featureText: {
    flex: 1,
    fontSize: 12,
    color: Colors.mutedForeground,
  },
  paymentSection: {
    gap: 8,
  },
  paymentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  stripeButtonPopular: {
    backgroundColor: '#6366F1',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  stripeButtonNormal: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  paymentButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  pointsButton: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  pointsButtonDisabled: {
    opacity: 0.5,
  },
  pointsButtonText: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: '600',
  },
  insufficientPointsText: {
    fontSize: 10,
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 4,
  },
});