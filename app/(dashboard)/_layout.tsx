import { Tabs, useRouter } from 'expo-router';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '@/constants/Colors';
import { useLanguage } from '@/contexts/LanguageContext';

export default function DashboardLayout() {
  const router = useRouter();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.foreground,
          tabBarStyle: {
            backgroundColor: Colors.card,
            borderTopColor: Colors.border + '4D',
            borderTopWidth: 1,
            paddingBottom: Math.max(insets.bottom, 10),
            paddingTop: 4,
            height: 70 + Math.max(insets.bottom, 10),
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '500',
            marginTop: 4,
            color: Colors.foreground,
          },
          tabBarItemStyle: {
            paddingVertical: 4,
          },
          headerStyle: {
            backgroundColor: Colors.background,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: Colors.border + '4D',
            height: 88,
          },
          headerTintColor: Colors.foreground,
          headerShadowVisible: false,
          headerLeftContainerStyle: {
            paddingLeft: 12,
            paddingRight: 8,
          },
          headerRightContainerStyle: {
            paddingRight: 12,
            paddingLeft: 8,
          },
          headerTitleAlign: 'left',
          headerTitleStyle: {
            fontSize: 18,
            fontWeight: '600',
            color: Colors.foreground,
            marginLeft: 8,
          },
          headerLeft: () => null, // Default: no back button
          headerRight: () => (
            <View style={styles.headerRight}>
              <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.headerButton}>
                <Ionicons name="person-outline" size={24} color={Colors.foreground} />
              </TouchableOpacity>
            </View>
          ),
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t.dashboard,
            headerTitle: t.dashboard,
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
                <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
              </TouchableOpacity>
            ),
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name={focused ? 'grid' : 'grid-outline'} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="scan"
          options={{
            title: t.scan,
            headerTitle: t.qrScanner,
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name={focused ? 'scan' : 'scan-outline'} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="points"
          options={{
            title: t.points,
            headerTitle: t.myPoints,
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name={focused ? 'wallet' : 'wallet-outline'} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="vouchers"
          options={{
            title: t.vouchers,
            headerTitle: t.myVouchers,
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name={focused ? 'pricetag' : 'pricetag-outline'} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="missions"
          options={{
            title: t.missionTab,
            headerTitle: t.missionTabTitle,
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name={focused ? 'rocket' : 'rocket-outline'} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="shop"
          options={{
            title: 'Shop',
            headerTitle: 'Gutschein Shop',
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon name={focused ? 'bag' : 'bag-outline'} color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="shop/success"
          options={{
            href: null, // This hides it from the tab bar
          }}
        />
      </Tabs>
    </View>
  );
}

function TabBarIcon({ name, color, focused }: { name: string; color: string; focused: boolean }) {
  return (
    <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
      <Ionicons name={name as any} size={24} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  iconWrapper: {
    width: 64,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperActive: {
    backgroundColor: Colors.primary + '33',
  },

  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.card + '60',
    borderWidth: 1,
    borderColor: Colors.border + '40',
  },
});
