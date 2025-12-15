import { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { useStripe } from '@stripe/stripe-react-native';
import { Colors } from '@/constants/Colors';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApiClient } from '@/lib/api-client';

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
  const { t } = useLanguage();
  const apiClient = useApiClient();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const handleStripePurchase = async () => {
    if (isNavigatingRef.current) return;
    
    setLoading(true);
    
    try {
      // Create payment intent on the server
      const response = await apiClient['request']('/create-payment-intent', {
        method: 'POST',
        body: JSON.stringify({
          bundleId: bundle.id,
          price: bundle.price,
          name: bundle.name,
          currency: 'eur',
        }),
      });

      if (!response.paymentIntent || !response.ephemeralKey || !response.customer) {
        throw new Error('Invalid payment setup response');
      }

      // Initialize the payment sheet
      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: 'Bonus Galaxy',
        customerId: response.customer,
        customerEphemeralKeySecret: response.ephemeralKey,
        paymentIntentClientSecret: response.paymentIntent,
        allowsDelayedPaymentMethods: true,
        defaultBillingDetails: {
          name: 'Bonus Galaxy Customer',
        },
        appearance: {
          colors: {
            primary: '#6366F1',
            background: '#0a1628',
            componentBackground: '#1e293b',
            componentBorder: '#334155',
            componentDivider: '#475569',
            primaryText: '#ffffff',
            secondaryText: '#94a3b8',
            componentText: '#ffffff',
            placeholderText: '#64748b',
          },
        },
      });

      if (initError) {
        console.error('Payment sheet init error:', initError);
        Alert.alert(t.error, 'Payment setup failed. Please try again.');
        setLoading(false);
        return;
      }

      // Present the payment sheet
      const { error: paymentError } = await presentPaymentSheet();

      if (paymentError) {
        if (paymentError.code === 'Canceled') {
          // User cancelled - just reset loading state
          setLoading(false);
          return;
        }
        console.error('Payment error:', paymentError);
        Alert.alert(t.error, paymentError.message || 'Payment failed. Please try again.');
        setLoading(false);
        return;
      }

      // Payment succeeded
      isNavigatingRef.current = true;
      onPurchaseSuccess('stripe');

    } catch (error) {
      console.error('Stripe purchase error:', error);
      Alert.alert(t.error, 'Payment setup failed. Please check your connection and try again.');
      if (!isNavigatingRef.current) {
        setLoading(false);
      }
    }
  };

  const handlePointsPurchase = async () => {
    if (isNavigatingRef.current) return;
    
    if (userPoints < bundle.pointsCost!) {
      Alert.alert(t.notEnoughPoints, 'Sammeln Sie mehr Punkte durch das Scannen von Belegen.');
      return;
    }
    
    setLoadingPoints(true);
    
    try {
      // Use the existing API client method
      const data = await apiClient.purchaseVoucher(bundle.id, bundle.pointsCost!);
      
      // If we get here, the purchase was successful
      isNavigatingRef.current = true;
      onPurchaseSuccess('points');
    } catch (error) {
      console.error('Error:', error);
      
      // Parse API error messages
      let errorMessage = 'Keine Verbindung möglich. Bitte überprüfen Sie Ihre Internetverbindung.';
      
      if (error instanceof Error) {
        if (error.message.includes('Insufficient points')) {
          errorMessage = t.notEnoughPoints + '. Bitte sammeln Sie mehr Punkte durch das Scannen von Belegen.';
        } else if (error.message.includes('400')) {
          errorMessage = 'Ungültige Anfrage. Bitte versuchen Sie es erneut.';
        } else if (error.message.includes('401')) {
          errorMessage = 'Bitte melden Sie sich erneut an.';
        } else if (error.message.includes('500')) {
          errorMessage = 'Server-Fehler. Bitte versuchen Sie es später erneut.';
        }
      }
      
      Alert.alert(t.error, errorMessage);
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
      {/* Gradient Background */}
      <LinearGradient
        colors={bundle.popular 
          ? ['rgba(99, 102, 241, 0.1)', 'rgba(147, 51, 234, 0.05)', 'transparent']
          : ['rgba(255, 255, 255, 0.08)', 'rgba(255, 255, 255, 0.02)', 'transparent']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      />
      
      {bundle.popular && (
        <View style={styles.popularBadge}>
          <Ionicons name="sparkles" size={12} color="#fff" />
          <Text style={styles.popularBadgeText}>{t.popularChoice}</Text>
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
              <Text style={styles.savingsText}>{t.save} €{savings}</Text>
            </View>
            <Text style={styles.savingsPercent}>({savingsPercent}% {t.discount})</Text>
          </View>
        </View>

        {/* Separator */}
        <View style={styles.separator} />
        
        {/* Features */}
        <View style={styles.features}>
          {bundle.features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <Ionicons name="checkmark" size={14} color="#10B981" />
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
                <Text style={styles.paymentButtonText}>{t.buyWithCard} - €{bundle.price}</Text>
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
                    {t.buyWithPoints} - {bundle.pointsCost.toLocaleString()} Punkte
                  </Text>
                </>
              )}
            </TouchableOpacity>
            
            {userPoints < bundle.pointsCost && (
              <Text style={styles.insufficientPointsText}>
                {t.notEnoughPoints} ({t.youHavePoints}: {userPoints.toLocaleString()})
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
    marginBottom: 24,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  normalCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  popularCard: {
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.25)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  cardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
  },
  popularBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  popularBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  content: {
    padding: 24,
    paddingBottom: 0,
    position: 'relative',
    zIndex: 1,
  },
  header: {
    marginBottom: 20,
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.foreground,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 14,
    color: Colors.mutedForeground,
    lineHeight: 20,
    opacity: 0.8,
  },
  pricing: {
    marginBottom: 24,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 8,
  },
  price: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.foreground,
    letterSpacing: -1,
  },
  originalPrice: {
    fontSize: 20,
    color: Colors.mutedForeground,
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  savingsBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  savingsText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
  },
  savingsPercent: {
    fontSize: 13,
    color: Colors.mutedForeground,
    opacity: 0.8,
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 20,
    marginHorizontal: -24,
  },
  features: {
    gap: 12,
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  featureIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: Colors.mutedForeground,
    lineHeight: 20,
  },
  paymentSection: {
    padding: 24,
    paddingTop: 0,
    gap: 12,
    position: 'relative',
    zIndex: 1,
  },
  paymentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    minHeight: 56,
  },
  stripeButtonPopular: {
    backgroundColor: '#6366F1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  stripeButtonNormal: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  paymentButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  pointsButton: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  pointsButtonDisabled: {
    opacity: 0.4,
  },
  pointsButtonText: {
    color: '#F59E0B',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  insufficientPointsText: {
    fontSize: 12,
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.8,
  },
});