import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Alert, Image, Modal } from 'react-native';
import { useUser, useAuth, useClerk } from '@clerk/clerk-expo';
import { useRouter, Redirect, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';
import { Language } from '@/constants/i18n';
import { useState, useEffect } from 'react';

export default function ProfileScreen() {
  const { user } = useUser();
  const { isSignedIn, isLoaded } = useAuth();
  const { signOut } = useClerk();
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [previousRoute, setPreviousRoute] = useState<string | null>(null);

  useEffect(() => {
    // Store the previous route from navigation state if available
    // For now, we'll assume if user is signed in, they likely came from dashboard
    if (isSignedIn) {
      setPreviousRoute('/(dashboard)');
    }
  }, [isSignedIn]);

  // Don't redirect automatically, show sign-in prompt instead
  if (isLoaded && !isSignedIn) {
    return (
      <View style={styles.container}>
        <StarField />
        <View style={styles.signInPrompt}>
          <Ionicons name="person-circle-outline" size={64} color={Colors.primary} />
          <Text style={styles.signInTitle}>Sign In Required</Text>
          <Text style={styles.signInText}>Please sign in to view your profile</Text>
          <TouchableOpacity 
            style={styles.signInButton} 
            onPress={() => router.push('/(auth)/sign-in')}
          >
            <Text style={styles.signInButtonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleSignOut = () => {
    Alert.alert(
      'Abmelden', 
      'Möchten Sie sich wirklich abmelden?', 
      [
        { text: 'Abbrechen', style: 'cancel' },
        { 
          text: 'Abmelden', 
          style: 'destructive', 
          onPress: async () => { 
            try {
              await signOut(); 
              router.replace('/(tabs)');
            } catch (error) {
              console.error('Sign out error:', error);
              Alert.alert('Fehler', 'Beim Abmelden ist ein Fehler aufgetreten.');
            }
          } 
        },
      ]
    );
  };

  const handleLanguageSelect = async (selectedLanguage: Language) => {
    await setLanguage(selectedLanguage);
    setShowLanguageModal(false);
  };

  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() || ''}`;

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View style={styles.headerTitle}>
              <Image source={require('@/assets/images/bonus-galaxy-logo.png')} style={styles.logo} resizeMode="contain" />
              <Text style={styles.headerTitleText}>{t.profile}</Text>
            </View>
          ),
          headerLeft: () => (
            <TouchableOpacity onPress={() => {
              // Navigate to dashboard if user is signed in, otherwise go back
              if (isSignedIn && previousRoute) {
                router.push(previousRoute as any);
              } else {
                router.push('/(tabs)');
              }
            }} style={styles.headerButton}>
              <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
            </TouchableOpacity>
          ),
        }}
      />
      <StarField />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || '?'}</Text>
          </View>
          <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
          <Text style={styles.email}>{user?.emailAddresses?.[0]?.emailAddress}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>1,250</Text>
            <Text style={styles.statLabel}>{t.nequada}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>{t.missions}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{t.gold}</Text>
            <Text style={styles.statLabel}>{t.tier}</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.section}>
          <MenuItem icon="person-outline" title={t.editProfile} onPress={() => {}} />
          <MenuItem icon="gift-outline" title={t.myRewards} onPress={() => {}} />
          <MenuItem icon="bar-chart-outline" title={t.activityHistory} onPress={() => {}} />
          <MenuItem icon="notifications-outline" title={t.notifications} onPress={() => {}} />
          <MenuItem 
            icon="globe-outline" 
            title={t.language} 
            subtitle={language === 'en' ? 'English' : 'Deutsch'}
            onPress={() => setShowLanguageModal(true)} 
          />
          <MenuItem icon="settings-outline" title={t.settings} onPress={() => router.push('/(tabs)/settings')} />
          <MenuItem icon="help-circle-outline" title={t.helpSupport} onPress={() => {}} />
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={20} color={Colors.foreground} />
          <Text style={styles.signOutText}>{t.signOut}</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Bonus Galaxy v1.0.0</Text>
          <Text style={styles.footerText}>{t.footerCopyright}</Text>
        </View>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.language}</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)} style={styles.modalCloseButton}>
                <Ionicons name="close" size={24} color={Colors.foreground} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.languageOptions}>
              <TouchableOpacity 
                style={[styles.languageOption, language === 'en' && styles.languageOptionActive]}
                onPress={() => handleLanguageSelect('en')}
              >
                <View style={styles.languageInfo}>
                  <Text style={styles.languageFlag}>🇺🇸</Text>
                  <View>
                    <Text style={styles.languageName}>English</Text>
                    <Text style={styles.languageNative}>English</Text>
                  </View>
                </View>
                {language === 'en' && (
                  <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.languageOption, language === 'de' && styles.languageOptionActive]}
                onPress={() => handleLanguageSelect('de')}
              >
                <View style={styles.languageInfo}>
                  <Text style={styles.languageFlag}>🇩🇪</Text>
                  <View>
                    <Text style={styles.languageName}>German</Text>
                    <Text style={styles.languageNative}>Deutsch</Text>
                  </View>
                </View>
                {language === 'de' && (
                  <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function MenuItem({ icon, title, subtitle, onPress }: { icon: string; title: string; subtitle?: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Ionicons name={icon as any} size={24} color={Colors.primary} style={styles.menuIcon} />
      <View style={styles.menuTextContainer}>
        <Text style={styles.menuText}>{title}</Text>
        {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.mutedForeground} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollView: { flex: 1 },
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 32, height: 32, borderRadius: 8, marginRight: Spacing.md },
  headerTitleText: { fontSize: 18, fontWeight: '700', color: Colors.foreground },
  headerButton: { padding: Spacing.sm },

  // Header
  header: { alignItems: 'center', padding: Spacing.xl, paddingTop: Spacing.lg },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: { fontSize: 40, fontWeight: 'bold', color: Colors.foreground },
  name: { fontSize: 28, fontWeight: '700', color: Colors.foreground, marginBottom: Spacing.xs },
  email: { fontSize: 16, color: Colors.mutedForeground },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.card + '80',
    borderWidth: 1,
    borderColor: Colors.border + '80',
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    justifyContent: 'space-around',
  },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '700', color: Colors.primary, marginBottom: Spacing.xs },
  statLabel: { fontSize: 12, color: Colors.mutedForeground },
  statDivider: { width: 1, backgroundColor: Colors.border },

  // Section
  section: { padding: Spacing.lg },

  // Menu Items
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card + '80',
    borderWidth: 1,
    borderColor: Colors.border + '80',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  menuIcon: { marginRight: Spacing.md },
  menuTextContainer: { flex: 1 },
  menuText: { fontSize: 16, color: Colors.foreground },
  menuSubtitle: { fontSize: 14, color: Colors.mutedForeground, marginTop: 2 },

  // Sign Out
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.error,
    marginHorizontal: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  signOutText: { color: Colors.foreground, fontSize: 16, fontWeight: '600' },

  // Footer
  footer: { alignItems: 'center', padding: Spacing.xl },
  footerText: { fontSize: 12, color: Colors.mutedForeground, marginBottom: Spacing.xs },

  // Language Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    margin: Spacing.lg,
    maxWidth: 400,
    width: '90%',
    borderWidth: 1,
    borderColor: Colors.border + '80',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '4D',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.foreground,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.card + '80',
  },
  languageOptions: {
    padding: Spacing.lg,
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.background + '80',
    borderWidth: 1,
    borderColor: Colors.border + '4D',
  },
  languageOptionActive: {
    borderColor: Colors.primary + '80',
    backgroundColor: Colors.primary + '1A',
  },
  languageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  languageFlag: {
    fontSize: 24,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.foreground,
  },
  languageNative: {
    fontSize: 14,
    color: Colors.mutedForeground,
  },

  // Sign-in prompt styles
  signInPrompt: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  signInTitle: { fontSize: 24, fontWeight: '700', color: Colors.foreground, marginTop: 16, marginBottom: 8 },
  signInText: { fontSize: 16, color: Colors.mutedForeground, textAlign: 'center', marginBottom: 24 },
  signInButton: { backgroundColor: Colors.primary, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 },
  signInButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
