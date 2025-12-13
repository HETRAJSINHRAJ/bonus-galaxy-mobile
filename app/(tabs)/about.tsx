import { ScrollView, View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SignedIn, SignedOut } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AboutScreen() {
  const { t } = useLanguage();
  const router = useRouter();

  return (
    <View style={styles.container}>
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
      <StarField />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <AboutHeroSection t={t} />
        <StorySection t={t} />
        <CrewStorySection t={t} />
        <NequadaSection t={t} />
      </ScrollView>
    </View>
  );
}

function AboutHeroSection({ t }: any) {
  return (
    <View style={styles.heroSection}>
      <Text style={styles.sectionLabel}>{t.navStory}</Text>
      <Text style={styles.heroTitle}>{t.legendOfCaptainKlaus}</Text>
      <Text style={styles.heroSubtitle}>{t.aboutSubtitle}</Text>
      <View style={styles.captainImageContainer}>
        <Image source={require('@/assets/images/captaion-klaus.jpg')} style={styles.captainImage} />
      </View>
    </View>
  );
}

function StorySection({ t }: any) {
  const chapters = [
    { chapter: 'Chapter 1', title: 'The Journey Begins', content: "Captain Klaus, a legendary space explorer, commanded the mighty spaceship Nebukadneza on a mission to chart the unexplored regions of the Bonus Galaxy. For decades, he traveled with his elite crew through nebulae and past dying stars, mapping the cosmos and collecting rare treasures from forgotten worlds." },
    { chapter: 'Chapter 2', title: 'The Emergency Landing', content: "During a routine hyperspace jump, a catastrophic malfunction in the ship's Nequada reactor forced an emergency landing on an unknown blue planet - Earth. The crash was devastating. The Nebukadneza lay crippled in the mountains, its Nequada reserves depleted and the crew stranded millions of light-years from home." },
    { chapter: 'Chapter 3', title: 'A New Mission', content: "Stranded on Earth, Captain Klaus discovered something remarkable: the inhabitants of this world had developed their own form of energy exchange - shopping. And hidden within this system was a way to generate Nequada through bonus points and rewards. The Bonus Galaxy was born - a way for Earth's people to help the crew while earning incredible rewards themselves." },
  ];

  return (
    <View style={styles.section}>
      <View style={styles.titleRow}>
        <Text style={styles.sectionTitle}>{t.howItAllBegan}</Text>
      </View>
      {chapters.map((chapter, index) => (
        <View key={index} style={styles.chapterCard}>
          <Text style={styles.chapterLabel}>{chapter.chapter}</Text>
          <Text style={styles.chapterTitle}>{chapter.title}</Text>
          <Text style={styles.chapterContent}>{chapter.content}</Text>
        </View>
      ))}
    </View>
  );
}

function CrewStorySection({ t }: any) {
  const crewMembers = [
    { name: t.crewTravelingJoeName, role: t.crewTravelingJoeRole, image: require('@/assets/images/traveling-20joe.jpg'), story: "Joe was the first to make contact with Earth's merchants. His expertise in navigating alien marketplaces made him invaluable in establishing the first partnerships with local retailers." },
    { name: t.crewMotorChrisiName, role: t.crewMotorChrisiRole, image: require('@/assets/images/motor-chrisi.jpg'), story: "Chrisi works tirelessly to repair the Nebukadneza's damaged systems. Every piece of Nequada collected brings her closer to restoring the ship's legendary engines." },
    { name: t.crewShoppingLizName, role: t.crewShoppingLizRole, image: require('@/assets/images/shopping-liz.jpg'), story: "Liz discovered the connection between Earth's bonus points and Nequada energy. She designed the Bonus Galaxy system that converts shopping rewards into spaceship fuel." },
  ];

  return (
    <View style={[styles.section, styles.crewSection]}>
      <View style={styles.titleRow}>
        <Text style={styles.sectionTitle}>{t.theStrandedCrew}</Text>
      </View>
      <Text style={styles.sectionSubtitle}>{t.crewSubtitle}</Text>
      {crewMembers.map((member, index) => (
        <View key={index} style={styles.crewStoryCard}>
          <View style={styles.crewImageWrapper}>
            <Image source={member.image} style={styles.crewStoryImage} />
            <LinearGradient colors={['transparent', Colors.card + 'CC']} style={styles.crewImageGradient} />
          </View>
          <View style={styles.crewStoryContent}>
            <Text style={styles.crewStoryRole}>{member.role}</Text>
            <Text style={styles.crewStoryName}>{member.name}</Text>
            <Text style={styles.crewStoryText}>{member.story}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function NequadaSection({ t }: any) {
  const features = [
    { icon: 'bag', title: t.shopAndEarn, desc: t.shopAndEarnDesc },
    { icon: 'clipboard', title: t.completeMissions, desc: t.completeMissionsDesc },
    { icon: 'lock-open', title: t.unlockTreasure, desc: t.unlockTreasureDesc },
  ];

  return (
    <View style={styles.section}>
      <View style={styles.titleRow}>
        <Text style={styles.sectionTitle}>{t.thePowerOfNequada}</Text>
      </View>
      <Text style={styles.sectionSubtitle}>{t.nequadaSubtitle}</Text>
      {features.map((feature, index) => (
        <View key={index} style={styles.nequadaFeature}>
          <View style={styles.nequadaIconContainer}>
            <Ionicons name={feature.icon as any} size={28} color={Colors.primary} />
          </View>
          <View style={styles.nequadaContent}>
            <Text style={styles.nequadaTitle}>{feature.title}</Text>
            <Text style={styles.nequadaDesc}>{feature.desc}</Text>
          </View>
        </View>
      ))}
      <Text style={styles.ctaText}>{t.helpCaptainKlaus}</Text>
      <TouchableOpacity style={styles.ctaButton}><Text style={styles.ctaButtonText}>{t.joinExpedition}</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollView: { flex: 1 },
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 32, height: 32, borderRadius: 8, marginRight: 12 },
  headerTitleText: { fontSize: 18, fontWeight: '700', color: Colors.foreground },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  headerButton: { padding: 10 },
  heroSection: { padding: 16, paddingVertical: 80, alignItems: 'center' },
  sectionLabel: { color: Colors.primary, fontSize: 12, fontWeight: '600', letterSpacing: 2, marginBottom: 16 },
  heroTitle: { fontSize: 36, fontWeight: '700', color: Colors.foreground, textAlign: 'center' },
  heroTitleHighlight: { fontSize: 36, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginBottom: 16 },
  heroSubtitle: { fontSize: 16, color: Colors.mutedForeground, textAlign: 'center', lineHeight: 24, marginBottom: 40 },
  captainImageContainer: { width: '100%', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: Colors.primary + '4D' },
  captainImage: { width: '100%', height: 300, resizeMode: 'cover' },
  section: { padding: 16, paddingVertical: 40 },
  crewSection: { backgroundColor: Colors.secondary + '4D' },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 32, fontWeight: '700', color: Colors.foreground, textAlign: 'center' },
  sectionTitleHighlight: { fontSize: 32, fontWeight: '700', color: Colors.primary, textAlign: 'center' },
  sectionSubtitle: { fontSize: 16, color: Colors.mutedForeground, textAlign: 'center', lineHeight: 24, marginBottom: 48 },
  chapterCard: { padding: 24, borderRadius: 16, borderWidth: 1, borderColor: Colors.border + '80', backgroundColor: Colors.card + '80', marginBottom: 16 },
  chapterLabel: { color: Colors.primary, fontSize: 12, fontWeight: '600', letterSpacing: 2, marginBottom: 8 },
  chapterTitle: { fontSize: 24, fontWeight: '700', color: Colors.foreground, marginBottom: 16 },
  chapterContent: { fontSize: 14, color: Colors.mutedForeground, lineHeight: 22 },
  crewStoryCard: { borderRadius: 16, borderWidth: 1, borderColor: Colors.border + '80', backgroundColor: Colors.card + '80', overflow: 'hidden', marginBottom: 16 },
  crewImageWrapper: { height: 200, width: '100%' },
  crewStoryImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  crewImageGradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '50%' },
  crewStoryContent: { padding: 20 },
  crewStoryRole: { color: Colors.primary, fontSize: 12, fontWeight: '600', letterSpacing: 1.5 },
  crewStoryName: { fontSize: 20, fontWeight: '700', color: Colors.foreground, marginTop: 4, marginBottom: 12 },
  crewStoryText: { fontSize: 14, color: Colors.mutedForeground, lineHeight: 21 },
  nequadaFeature: { flexDirection: 'row', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: Colors.border + '80', backgroundColor: Colors.card + '80', marginBottom: 16 },
  nequadaIconContainer: { width: 56, height: 56, borderRadius: 12, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  nequadaContent: { flex: 1 },
  nequadaTitle: { fontSize: 18, fontWeight: '700', color: Colors.foreground, marginBottom: 4 },
  nequadaDesc: { fontSize: 14, color: Colors.mutedForeground },
  ctaText: { fontSize: 20, fontWeight: '700', color: Colors.foreground, textAlign: 'center', marginTop: 48, marginBottom: 24 },
  ctaButton: { width: '100%', backgroundColor: Colors.primary, padding: 16, borderRadius: 12, alignItems: 'center' },
  ctaButtonText: { color: Colors.foreground, fontSize: 16, fontWeight: '600' },
});
