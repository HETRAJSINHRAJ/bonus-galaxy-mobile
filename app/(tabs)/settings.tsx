import { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Switch, Alert, Image } from 'react-native';
import { useUser } from '@clerk/clerk-expo';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius } from '@/constants/Colors';
import { StarField } from '@/components/StarField';

export default function SettingsScreen() {
  const { user } = useUser();
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [language, setLanguage] = useState('en');

  const handleLanguageChange = () => {
    Alert.alert('Change Language', 'Select your preferred language', [
      { text: 'English', onPress: () => setLanguage('en') },
      { text: 'Deutsch', onPress: () => setLanguage('de') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View style={styles.headerTitle}>
              <Image source={require('@/assets/images/bonus-galaxy-logo.png')} style={styles.logo} resizeMode="contain" />
              <Text style={styles.headerTitleText}>Settings</Text>
            </View>
          ),
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
              <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
            </TouchableOpacity>
          ),
        }}
      />
      <StarField />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.card}>
            <MenuItem icon="person-outline" title="Edit Profile" subtitle="Update your personal information" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem icon="lock-closed-outline" title="Change Password" subtitle="Update your password" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem icon="mail-outline" title="Email" subtitle={user?.emailAddresses?.[0]?.emailAddress || ''} onPress={() => {}} />
          </View>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.card}>
            <ToggleItem icon="notifications-outline" title="Push Notifications" subtitle="Receive app notifications" value={notifications} onValueChange={setNotifications} />
            <View style={styles.divider} />
            <ToggleItem icon="mail-unread-outline" title="Email Updates" subtitle="Receive email newsletters" value={emailUpdates} onValueChange={setEmailUpdates} />
            <View style={styles.divider} />
            <ToggleItem icon="moon-outline" title="Dark Mode" subtitle="Use dark theme" value={darkMode} onValueChange={setDarkMode} />
            <View style={styles.divider} />
            <MenuItem icon="globe-outline" title="Language" subtitle={language === 'en' ? 'English' : 'Deutsch'} onPress={handleLanguageChange} />
          </View>
        </View>

        {/* Privacy & Security */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Security</Text>
          <View style={styles.card}>
            <MenuItem icon="shield-checkmark-outline" title="Privacy Policy" subtitle="Read our privacy policy" onPress={() => router.push('/(tabs)/privacy')} />
            <View style={styles.divider} />
            <MenuItem icon="document-text-outline" title="Terms of Service" subtitle="Read our terms" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem icon="finger-print-outline" title="Data & Privacy" subtitle="Manage your data" onPress={() => {}} />
          </View>
        </View>

        {/* App Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App</Text>
          <View style={styles.card}>
            <MenuItem icon="trash-outline" title="Clear Cache" subtitle="Free up storage space" onPress={() => Alert.alert('Clear Cache', 'Are you sure?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: () => Alert.alert('Success', 'Cache cleared') }])} />
            <View style={styles.divider} />
            <MenuItem icon="information-circle-outline" title="About" subtitle="Version 1.0.0" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem icon="help-circle-outline" title="Help & Support" subtitle="Get help with the app" onPress={() => {}} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function MenuItem({ icon, title, subtitle, onPress }: { icon: string; title: string; subtitle: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Ionicons name={icon as any} size={24} color={Colors.primary} style={styles.menuIcon} />
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.mutedForeground} />
    </TouchableOpacity>
  );
}

function ToggleItem({ icon, title, subtitle, value, onValueChange }: { icon: string; title: string; subtitle: string; value: boolean; onValueChange: (v: boolean) => void }) {
  return (
    <View style={styles.menuItem}>
      <Ionicons name={icon as any} size={24} color={Colors.primary} style={styles.menuIcon} />
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ false: Colors.muted, true: Colors.primary }} thumbColor={Colors.foreground} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollView: { flex: 1 },
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 32, height: 32, borderRadius: 8, marginRight: Spacing.md },
  headerTitleText: { fontSize: 18, fontWeight: '700', color: Colors.foreground },
  headerButton: { padding: Spacing.sm },
  section: { padding: Spacing.lg },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.foreground, marginBottom: Spacing.md },
  card: { backgroundColor: Colors.card + '80', borderWidth: 1, borderColor: Colors.border + '80', borderRadius: BorderRadius.lg, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md },
  menuIcon: { marginRight: Spacing.md },
  menuContent: { flex: 1 },
  menuTitle: { fontSize: 16, color: Colors.foreground, marginBottom: Spacing.xs },
  menuSubtitle: { fontSize: 14, color: Colors.mutedForeground },
  divider: { height: 1, backgroundColor: Colors.border, marginLeft: Spacing.md + 24 + Spacing.md },
});
