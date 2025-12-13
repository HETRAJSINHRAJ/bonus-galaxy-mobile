import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Image, TextInput } from 'react-native';
import { SignedIn, SignedOut } from '@clerk/clerk-expo';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useLanguage();

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View style={styles.headerTitle}>
              <Image source={require('@/assets/images/bonus-galaxy-logo.png')} style={styles.logo} resizeMode="contain" />
              <Text style={styles.headerTitleText}>Bonus Galaxy</Text>
            </View>
          ),
          headerRight: () => (
            <View style={styles.headerRight}>
              <SignedOut>
                <TouchableOpacity onPress={() => router.push('/(auth)/sign-in')} style={styles.headerButton}>
                  <Ionicons name="enter-outline" size={24} color={Colors.foreground} />
                </TouchableOpacity>
              </SignedOut>
              <SignedIn>
                <TouchableOpacity onPress={() => router.push('/(dashboard)')} style={styles.headerButton}>
                  <Ionicons name="grid-outline" size={24} color={Colors.foreground} />
                </TouchableOpacity>
              </SignedIn>
              <TouchableOpacity onPress={() => router.push('/(tabs)/privacy')} style={styles.headerButton}>
                <Ionicons name="shield-checkmark-outline" size={24} color={Colors.foreground} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      <View style={styles.container}>
        <StarField />
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <HeroSection t={t} />
          <CrewSection t={t} />
          <MissionSection t={t} />
          <JoinSection t={t} />
          <FooterSection t={t} />
        </ScrollView>
      </View>
    </>
  );
}

function HeroSection({ t }: any) {
  return (
    <View style={styles.heroSection}>
      {/* Big Win Banner */}
      <View style={styles.bigWinBanner}>
        <View style={styles.bigWinHeader}>
          <Ionicons name="trophy" size={32} color={Colors.amber} />
          <Text style={styles.bigWinLabel}>{t.heroBigWin}</Text>
          <Ionicons name="trophy" size={32} color={Colors.amber} />
        </View>
        <Text style={styles.bigWinTitle}>{t.heroYearsOf} of</Text>
        <Text style={styles.bigWinTitle}>{t.heroHotelLuxury}</Text>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4].map((i) => <Ionicons key={i} name="star" size={24} color={Colors.amber} />)}
        </View>
      </View>

      {/* Coming 2026 Badge */}
      <View style={styles.comingBadge}>
        <Text style={styles.comingBadgeText}>{t.heroComing}</Text>
      </View>

      {/* Main Headline */}
      <Text style={styles.heroTitle}>{t.heroJoinThe}</Text>
      <Text style={styles.heroTitleHighlight}>{t.heroGalacticExpedition}</Text>
      <Text style={styles.heroSubtitle}>{t.heroSubtitle}</Text>

      {/* Captain Klaus Image */}
      <View style={styles.captainCard}>
        <Image source={require('@/assets/images/captaion-klaus.jpg')} style={styles.captainImage} />
        <LinearGradient colors={['transparent', Colors.background + 'E6']} style={styles.imageGradient} />
        <View style={styles.captainOverlay}>
          <Text style={styles.captainRole}>{t.heroMissionCommander}</Text>
          <Text style={styles.captainName}>Captain Klaus</Text>
        </View>
      </View>
    </View>
  );
}

function CrewSection({ t }: any) {
  const crewMembers = [
    { name: t.crewTravelingJoeName, role: t.crewTravelingJoeRole, desc: t.crewTravelingJoeDesc, image: require('@/assets/images/traveling-20joe.jpg') },
    { name: t.crewMotorChrisiName, role: t.crewMotorChrisiRole, desc: t.crewMotorChrisiDesc, image: require('@/assets/images/motor-chrisi.jpg') },
    { name: t.crewShoppingLizName, role: t.crewShoppingLizRole, desc: t.crewShoppingLizDesc, image: require('@/assets/images/shopping-liz.jpg') },
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{t.crewTitle}</Text>
      <Text style={styles.sectionTitle}>{t.crewMeetExplorers}</Text>
      <Text style={styles.sectionSubtitle}>{t.crewJoinTeam}</Text>
      
      {crewMembers.map((member, index) => (
        <View key={index} style={styles.crewCard}>
          <Image source={member.image} style={styles.crewImage} />
          <LinearGradient colors={['transparent', Colors.background + 'F2']} locations={[0.3, 1]} style={styles.crewGradient} />
          <View style={styles.crewOverlay}>
            <Text style={styles.crewRole}>{member.role}</Text>
            <Text style={styles.crewName}>{member.name}</Text>
            <Text style={styles.crewDesc} numberOfLines={2}>{member.desc}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function MissionSection({ t }: any) {
  const features = [
    { icon: 'flame', title: t.missionCollectNequada, desc: t.missionCollectNequadaDesc },
    { icon: 'gift', title: t.missionRedeemRewards, desc: t.missionRedeemRewardsDesc },
    { icon: 'trophy', title: t.missionWinBig, desc: t.missionWinBigDesc },
    { icon: 'game-controller', title: t.missionPlayEarn, desc: t.missionPlayEarnDesc },
  ];

  return (
    <View style={[styles.section, styles.missionSection]}>
      <Text style={styles.sectionLabel}>{t.missionTitle}</Text>
      <Text style={styles.sectionTitle}>{t.missionSectionTitle}</Text>
      <Text style={styles.sectionTitleHighlight}>{t.missionSectionTitleHighlight}</Text>
      <Text style={styles.sectionSubtitle}>{t.missionSubtitle}</Text>

      {features.map((feature, index) => (
        <View key={index} style={styles.featureCard}>
          <View style={styles.featureIconContainer}>
            <Ionicons name={feature.icon as any} size={28} color={Colors.primary} />
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>{feature.title}</Text>
            <Text style={styles.featureDesc}>{feature.desc}</Text>
          </View>
        </View>
      ))}

      <View style={styles.statsGrid}>
        <View style={styles.statItem}><Text style={styles.statValue}>200K+</Text><Text style={styles.statLabel}>{t.statsWeeklyViewers}</Text></View>
        <View style={styles.statItem}><Text style={styles.statValue}>30</Text><Text style={styles.statLabel}>{t.statsYearsOfPrizes}</Text></View>
        <View style={styles.statItem}><Text style={styles.statValue}>4</Text><Text style={styles.statLabel}>{t.statsPartnerSectors}</Text></View>
        <View style={styles.statItem}><Text style={styles.statValue}>∞</Text><Text style={styles.statLabel}>{t.statsAdventures}</Text></View>
      </View>
    </View>
  );
}

function JoinSection({ t }: any) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{t.joinLaunch}</Text>
      <Text style={styles.sectionTitle}>{t.joinTitle}</Text>
      <Text style={styles.sectionTitleHighlight}>{t.joinTitleHighlight}</Text>
      <Text style={styles.sectionSubtitle}>{t.joinSubtitle}</Text>
      <TextInput style={styles.emailInput} placeholder={t.joinPlaceholder} placeholderTextColor={Colors.mutedForeground} keyboardType="email-address" autoCapitalize="none" />
      <TouchableOpacity style={styles.joinButton}><Text style={styles.joinButtonText}>{t.joinButton}</Text></TouchableOpacity>
    </View>
  );
}

function FooterSection({ t }: any) {
  return (
    <View style={styles.footer}>
      <Text style={styles.footerTitle}>Bonus Galaxy</Text>
      <View style={styles.footerLinks}>
        <TouchableOpacity><Text style={styles.footerLink}>{t.footerAbout}</Text></TouchableOpacity>
        <TouchableOpacity><Text style={styles.footerLink}>{t.footerContact}</Text></TouchableOpacity>
        <TouchableOpacity><Text style={styles.footerLink}>{t.footerPrivacy}</Text></TouchableOpacity>
      </View>
      <Text style={styles.footerCopyright}>{t.footerCopyright}</Text>
      <Text style={styles.footerTagline}>{t.footerTagline}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollView: { flex: 1 },
  
  // Header - matching Flutter AppBar
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 32, height: 32, borderRadius: 8, marginRight: 12 },
  headerTitleText: { fontSize: 18, fontWeight: '700', color: Colors.foreground },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  headerButton: { padding: 10 },
  
  // Hero Section
  heroSection: { padding: 16, paddingTop: 80, alignItems: 'center' },
  bigWinBanner: { width: '100%', padding: 24, borderRadius: 16, borderWidth: 2, borderColor: Colors.amber + '80', backgroundColor: Colors.amber + '33', alignItems: 'center', marginBottom: 32 },
  bigWinHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  bigWinLabel: { color: Colors.amber, fontSize: 14, fontWeight: 'bold', letterSpacing: 2, marginHorizontal: 12 },
  bigWinTitle: { fontSize: 28, fontWeight: '900', color: Colors.foreground, textAlign: 'center' },
  starsRow: { flexDirection: 'row', marginTop: 12 },
  comingBadge: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24, borderWidth: 1, borderColor: Colors.primary + '80', backgroundColor: Colors.primary + '1A', marginBottom: 32 },
  comingBadgeText: { color: Colors.primary, fontSize: 12, fontWeight: '600', letterSpacing: 2 },
  heroTitle: { fontSize: 36, fontWeight: '700', color: Colors.foreground, textAlign: 'center' },
  heroTitleHighlight: { fontSize: 36, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 24 },
  heroSubtitle: { fontSize: 16, color: Colors.mutedForeground, textAlign: 'center', lineHeight: 24, paddingHorizontal: 16, marginBottom: 40 },
  
  // Captain Card
  captainCard: { width: '100%', height: 300, borderRadius: 16, borderWidth: 1, borderColor: Colors.border + '80', overflow: 'hidden', marginHorizontal: 16 },
  captainImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  imageGradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%' },
  captainOverlay: { position: 'absolute', bottom: 24, left: 24, right: 24 },
  captainRole: { color: Colors.primary, fontSize: 12, fontWeight: '600', letterSpacing: 1.5 },
  captainName: { fontSize: 24, fontWeight: '700', color: Colors.foreground, marginTop: 4 },

  // Section styles
  section: { padding: 16, paddingVertical: 80 },
  missionSection: { backgroundColor: Colors.secondary + '4D' },
  sectionLabel: { color: Colors.primary, fontSize: 12, fontWeight: '600', letterSpacing: 2, textAlign: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 32, fontWeight: '700', color: Colors.foreground, textAlign: 'center' },
  sectionTitleHighlight: { fontSize: 32, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 16 },
  sectionSubtitle: { fontSize: 16, color: Colors.mutedForeground, textAlign: 'center', lineHeight: 24, marginBottom: 48 },

  // Crew cards
  crewCard: { width: '100%', height: 200, borderRadius: 16, borderWidth: 1, borderColor: Colors.border + '80', overflow: 'hidden', marginBottom: 16 },
  crewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  crewGradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '100%' },
  crewOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20 },
  crewRole: { color: Colors.primary, fontSize: 12, fontWeight: '600', letterSpacing: 1.5 },
  crewName: { fontSize: 20, fontWeight: '700', color: Colors.foreground, marginTop: 4, marginBottom: 8 },
  crewDesc: { fontSize: 13, color: Colors.mutedForeground, lineHeight: 18 },

  // Feature cards
  featureCard: { flexDirection: 'row', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: Colors.border + '80', backgroundColor: Colors.card + '80', marginBottom: 16 },
  featureIconContainer: { width: 56, height: 56, borderRadius: 12, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  featureContent: { flex: 1 },
  featureTitle: { fontSize: 18, fontWeight: '700', color: Colors.foreground, marginBottom: 8 },
  featureDesc: { fontSize: 14, color: Colors.mutedForeground, lineHeight: 21 },

  // Stats
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', marginTop: 48 },
  statItem: { alignItems: 'center', width: '45%', marginBottom: 24 },
  statValue: { fontSize: 32, fontWeight: '700', color: Colors.primary },
  statLabel: { fontSize: 12, color: Colors.mutedForeground, textAlign: 'center', marginTop: 4 },

  // Join section
  emailInput: { width: '100%', backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border + '80', borderRadius: 12, padding: 16, fontSize: 16, color: Colors.foreground, marginBottom: 16 },
  joinButton: { width: '100%', backgroundColor: Colors.primary, padding: 16, borderRadius: 12, alignItems: 'center' },
  joinButtonText: { color: Colors.foreground, fontSize: 16, fontWeight: '600' },

  // Footer
  footer: { padding: 24, borderTopWidth: 1, borderTopColor: Colors.border + '4D', alignItems: 'center' },
  footerTitle: { fontSize: 18, fontWeight: '700', color: Colors.foreground, marginBottom: 24 },
  footerLinks: { flexDirection: 'row', marginBottom: 16 },
  footerLink: { color: Colors.mutedForeground, fontSize: 14, marginHorizontal: 12 },
  footerCopyright: { color: Colors.mutedForeground, fontSize: 12, marginBottom: 8 },
  footerTagline: { color: Colors.mutedForeground + '99', fontSize: 10, letterSpacing: 2 },
});
