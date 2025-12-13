import { View, Text, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth, SignedIn, SignedOut } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

interface AppHeaderProps {
  showBack?: boolean;
  title?: string;
}

export function AppHeader({ showBack = false, title }: AppHeaderProps) {
  const router = useRouter();

  const handleLanguageChange = () => {
    Alert.alert('Change Language', 'Select your preferred language', [
      { text: 'Deutsch', onPress: () => {} },
      { text: 'English', onPress: () => {} },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return {
    headerTitle: () => (
      <View style={styles.headerTitle}>
        {showBack ? (
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
          </TouchableOpacity>
        ) : null}
        <Image
          source={require('@/assets/images/bonus-galaxy-logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.headerTitleText}>{title || 'Bonus Galaxy'}</Text>
      </View>
    ),
    headerRight: () => (
      <View style={styles.headerRight}>
        <SignedOut>
          <TouchableOpacity onPress={() => router.push('/(auth)/sign-in')} style={styles.headerButton}>
            <Ionicons name="log-in-outline" size={24} color={Colors.foreground} />
          </TouchableOpacity>
        </SignedOut>
        <SignedIn>
          <TouchableOpacity onPress={() => router.push('/(tabs)/dashboard')} style={styles.headerButton}>
            <Ionicons name="grid-outline" size={24} color={Colors.foreground} />
          </TouchableOpacity>
        </SignedIn>
        <TouchableOpacity onPress={() => router.push('/(tabs)/privacy')} style={styles.headerButton}>
          <Ionicons name="shield-outline" size={24} color={Colors.foreground} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleLanguageChange} style={styles.headerButton}>
          <Ionicons name="language-outline" size={24} color={Colors.foreground} />
        </TouchableOpacity>
      </View>
    ),
    headerLeft: showBack ? () => null : undefined,
  };
}

export function DashboardHeader({ onSignOut }: { onSignOut: () => void }) {
  const router = useRouter();

  return {
    headerTitle: () => (
      <View style={styles.headerTitle}>
        <Image
          source={require('@/assets/images/bonus-galaxy-logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.headerTitleText}>Dashboard</Text>
      </View>
    ),
    headerLeft: () => (
      <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
        <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
      </TouchableOpacity>
    ),
    headerRight: () => (
      <View style={styles.headerRight}>
        <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.headerButton}>
          <Ionicons name="person-outline" size={24} color={Colors.foreground} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onSignOut} style={styles.headerButton}>
          <Ionicons name="log-out-outline" size={24} color={Colors.foreground} />
        </TouchableOpacity>
      </View>
    ),
  };
}

export function SimpleHeader({ title, showBack = true }: { title: string; showBack?: boolean }) {
  const router = useRouter();

  return {
    headerTitle: () => (
      <View style={styles.headerTitle}>
        <Image
          source={require('@/assets/images/bonus-galaxy-logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.headerTitleText}>{title}</Text>
      </View>
    ),
    headerLeft: showBack ? () => (
      <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
        <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
      </TouchableOpacity>
    ) : undefined,
  };
}

const styles = StyleSheet.create({
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 8,
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    marginRight: 12,
  },
  headerTitleText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.foreground,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
  },
});
