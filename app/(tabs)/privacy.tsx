import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';

export default function PrivacyScreen() {
  const { t } = useLanguage();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View style={styles.headerTitle}>
              <Image source={require('@/assets/images/bonus-galaxy-logo.png')} style={styles.logo} resizeMode="contain" />
              <Text style={styles.headerTitleText}>{t.privacyPolicy}</Text>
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
        <View style={styles.header}>
          <Text style={styles.title}>{t.privacyPolicy}</Text>
          <Text style={styles.subtitle}>{t.privacySubtitle}</Text>
        </View>

        <View style={styles.content}>
          <PrivacySection title="1. Data Controller" content={'The data controller within the meaning of Art. 4 No. 7 GDPR for the processing of your personal data is:\n\nBonus Galaxy\nKlaus J. Kohlmayr\nMauerbach 2/5\n5550 Radstadt\nAustria\n\nEmail: office@bonus-galaxy.com'} />
          <PrivacySection title="2. Principles of Data Processing" content="We process your personal data exclusively on the basis of legal provisions (GDPR, TKG 2003). In this privacy policy, we inform you about the most important aspects of data processing within our Bonus Galaxy loyalty program and voucher system." />
          <PrivacySection title="3. What Data is Processed?" content={'As part of the Bonus Galaxy loyalty program, we process the following categories of personal data:\n\n3.1 Master Data\n• First and last name\n• Email address\n• Postal address (optional)\n• Date of birth (optional)\n• Phone number (optional)\n\n3.2 Transaction Data\n• Purchase date and time\n• Store location\n• Purchase value\n• Collected and redeemed bonus points\n• Redeemed vouchers\n\n3.3 Technical Data\n• IP address\n• Browser type and version\n• Device type\n• Access time'} />
          <PrivacySection title="4. Purpose and Legal Basis" content={'4.1 Contract Fulfillment (Art. 6 Para. 1 lit. b GDPR)\n• Processing of membership\n• Crediting and management of bonus points\n• Redemption of vouchers and rewards\n• Provision of member account\n\n4.2 Legitimate Interest (Art. 6 Para. 1 lit. f GDPR)\n• Improvement of our services\n• Fraud prevention\n• Statistical evaluations\n\n4.3 Consent (Art. 6 Para. 1 lit. a GDPR)\n• Sending newsletters\n• Profiling for recommendations\n• Participation in contests'} />
          <PrivacySection title="5. Data Sharing" content={'Your data is processed exclusively within the loyalty program. Sharing only occurs:\n\n• With partner companies for voucher redemption\n• With IT service providers (processors)\n• With authorities if legally obligated\n\nYour data will not be shared or sold to third parties for advertising purposes.'} />
          <PrivacySection title="6. Storage Duration" content={'We store your personal data only as long as necessary:\n\n• Membership data: During active membership and up to 3 years after termination\n• Transaction data: 7 years (legal retention obligations)\n• Newsletter consents: Until revocation\n• Technical data: Maximum 12 months'} />
          <PrivacySection title="7. Your Rights as a Data Subject" content={'According to GDPR, you have the following rights:\n\n• Right to Access (Art. 15 GDPR)\n• Right to Rectification (Art. 16 GDPR)\n• Right to Erasure (Art. 17 GDPR)\n• Right to Restriction (Art. 18 GDPR)\n• Right to Data Portability (Art. 20 GDPR)\n• Right to Object (Art. 21 GDPR)\n• Right to Withdraw Consent'} />
          <PrivacySection title="8. Right to Complain" content={'You have the right to lodge a complaint with the competent supervisory authority:\n\nAustrian Data Protection Authority\nBarichgasse 40-42\n1030 Vienna\nPhone: +43 1 52 152-0\nEmail: dsb@dsb.gv.at\nWebsite: www.dsb.gv.at'} />
          <PrivacySection title="9. Cookies and Tracking" content={'Our website uses cookies to provide you with the best possible user experience:\n\n• Technically necessary cookies: Required for operation\n• Analytics cookies: Help us understand usage (with consent)\n• Marketing cookies: Show relevant advertising (with consent)\n\nYou can adjust your cookie settings at any time.'} />
          <PrivacySection title="10. Data Security" content="We employ technical and organizational security measures to protect your data against accidental or intentional manipulation, loss, destruction, or access by unauthorized persons. Our security measures are continuously improved. Data transmission is SSL/TLS encrypted." />
          <PrivacySection title="11. Changes to this Privacy Policy" content="We reserve the right to adapt this privacy policy so that it always complies with current legal requirements or to implement changes to our services." />
          <PrivacySection title="12. Contact for Privacy Inquiries" content={'If you have questions about data protection or wish to exercise your rights, please contact us at:\n\nBonus Galaxy - Data Protection\nKlaus J. Kohlmayr\nMauerbach 2/5\n5550 Radstadt\nAustria\n\nEmail: office@bonus-galaxy.com'} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Last updated: December 2024</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function PrivacySection({ title, content }: { title: string; content: string }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionContent}>{content}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollView: { flex: 1 },
  
  // Header
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 32, height: 32, borderRadius: 8, marginRight: 12 },
  headerTitleText: { fontSize: 18, fontWeight: '700', color: Colors.foreground },
  headerButton: { paddingHorizontal: 8, paddingVertical: 8 },
  
  header: { padding: 16, paddingTop: 60 },
  title: { fontSize: 32, fontWeight: '700', color: Colors.foreground, marginBottom: 8 },
  subtitle: { fontSize: 14, color: Colors.mutedForeground },
  content: { padding: 16 },
  section: {
    marginBottom: 24,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border + '4D',
    backgroundColor: Colors.card + '4D',
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.primary, marginBottom: 12 },
  sectionContent: { fontSize: 14, color: Colors.mutedForeground, lineHeight: 22 },
  footer: { padding: 24, alignItems: 'center' },
  footerText: { fontSize: 12, color: Colors.mutedForeground },
});
