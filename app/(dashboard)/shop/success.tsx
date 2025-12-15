import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';

// Next steps will be created inside component to use translations

export default function ShopSuccessScreen() {
  const router = useRouter();
  const { payment } = useLocalSearchParams<{ payment?: string }>();
  const { t } = useLanguage();
  
  // Payment parameter can be used for conditional rendering in the future
  console.log('Payment method:', payment);

  const nextSteps = [
    {
      icon: 'mail' as const,
      text: 'Du erhältst eine Bestätigungs-E-Mail mit allen Details',
    },
    {
      icon: 'gift' as const,
      text: 'Deine Gutscheine findest du unter "Meine Gutscheine"',
    },
    {
      icon: 'cash' as const,
      text: 'Eventuelle Bonuspunkte wurden deinem Konto gutgeschrieben',
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <StarField />
      
      {/* Floating decorative elements */}
      <View style={styles.decorativeElement1} />
      <View style={styles.decorativeElement2} />
      
      <View style={styles.mainContent}>
        {/* Success Card */}
        <View style={styles.successCard}>
          {/* Gradient overlay */}
          <LinearGradient
            colors={['rgba(16, 185, 129, 0.05)', 'rgba(79, 70, 229, 0.05)', 'transparent']}
            style={styles.gradientOverlay}
          />
          
          {/* Animated stars */}
          <Ionicons name="star" size={24} color="#f59e0b" style={styles.star1} />
          <Ionicons name="star" size={16} color="#f59e0b" style={styles.star2} />
          <Ionicons name="sparkles" size={20} color="#818cf8" style={styles.star3} />
          
          <View style={styles.contentContainer}>
            {/* Success Icon */}
            <View style={styles.successIconContainer}>
              <LinearGradient
                colors={['rgba(16, 185, 129, 0.2)', 'rgba(5, 150, 105, 0.2)']}
                style={styles.successIconBackground}
              >
                <Ionicons name="checkmark-circle" size={48} color="#34d399" />
              </LinearGradient>
              <View style={styles.successIconGlow} />
            </View>
            
            {/* Message */}
            <View style={styles.messageContainer}>
              <Text style={styles.successTitle}>{t.successful}</Text>
              <Text style={styles.successSubtitle}>
                Vielen Dank für deinen Kauf. Deine Gutscheine wurden erfolgreich freigeschaltet.
              </Text>
            </View>

            {/* Next Steps */}
            <View style={styles.nextStepsContainer}>
              <View style={styles.nextStepsHeader}>
                <Ionicons name="sparkles" size={20} color="#818cf8" />
                <Text style={styles.nextStepsTitle}>Nächste Schritte:</Text>
              </View>
              <View style={styles.nextStepsList}>
                {nextSteps.map((step, index) => (
                  <View key={index} style={styles.stepContainer}>
                    <View style={styles.stepIconContainer}>
                      <Ionicons name={step.icon} size={20} color="#818cf8" />
                    </View>
                    <Text style={styles.stepText}>{step.text}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push('/(dashboard)/vouchers')}
              >
                <Text style={styles.primaryButtonText}>{t.myVouchers}</Text>
                <Ionicons name="arrow-forward" size={16} color="#fff" />
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => router.push('/(dashboard)/shop')}
              >
                <Ionicons name="bag" size={16} color="#fff" />
                <Text style={styles.secondaryButtonText}>{t.buyMore}</Text>
              </TouchableOpacity>
            </View>

            {/* Trust badge */}
            <View style={styles.trustBadge}>
              <View style={styles.trustBadgeDot} />
              <Text style={styles.trustBadgeText}>Sichere Transaktion abgeschlossen</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  decorativeElement1: {
    position: 'absolute',
    top: 80,
    right: 40,
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    filter: 'blur(40px)',
  },
  decorativeElement2: {
    position: 'absolute',
    bottom: 80,
    left: 40,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    filter: 'blur(40px)',
  },
  successCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 32,
    marginTop: 48,
    overflow: 'hidden',
    position: 'relative',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  star1: {
    position: 'absolute',
    top: 24,
    right: 24,
    opacity: 0.3,
  },
  star2: {
    position: 'absolute',
    top: 48,
    right: 64,
    opacity: 0.2,
  },
  star3: {
    position: 'absolute',
    top: 32,
    left: 32,
    opacity: 0.3,
  },
  contentContainer: {
    position: 'relative',
    zIndex: 10,
    alignItems: 'center',
  },
  successIconContainer: {
    marginBottom: 32,
    alignItems: 'center',
  },
  successIconBackground: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  successIconGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    borderRadius: 48,
    filter: 'blur(20px)',
  },
  messageContainer: {
    marginBottom: 32,
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    lineHeight: 24,
  },
  nextStepsContainer: {
    width: '100%',
    marginBottom: 32,
  },
  nextStepsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    justifyContent: 'center',
  },
  nextStepsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  nextStepsList: {
    spaceY: 12,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  stepText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    flex: 1,
    paddingTop: 8,
    lineHeight: 20,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 24,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  trustBadgeDot: {
    width: 8,
    height: 8,
    backgroundColor: '#34d399',
    borderRadius: 4,
    marginRight: 8,
  },
  trustBadgeText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
  },
});