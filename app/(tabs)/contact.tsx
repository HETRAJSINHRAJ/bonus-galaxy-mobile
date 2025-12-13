import { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SignedIn, SignedOut } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';

export default function ContactScreen() {
  const { t } = useLanguage();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name || !email || !subject || !message) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert('Success', t.contactSuccessMessage);
      setName(''); setEmail(''); setSubject(''); setMessage('');
    }, 1500);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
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
        <View style={styles.header}>
          <Text style={styles.title}>{t.contactTitle}</Text>
          <Text style={styles.subtitle}>{t.contactSubtitle}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>{t.contactInfoTitle}</Text>
            <ContactInfoItem icon="business" title={t.contactCompany} content={'Bonus Galaxy\nKlaus J. Kohlmayr'} />
            <ContactInfoItem icon="location" title={t.contactAddress} content={'Mauerbach 2/5\n5550 Radstadt\nAustria'} />
            <ContactInfoItem icon="mail" title={t.contactEmail} content="office@bonus-galaxy.com" />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>"{t.contactQuote}"</Text>
            <Text style={styles.quoteAuthor}>— Captain Klaus</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>{t.contactFormTitle}</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t.contactNameLabel}</Text>
              <TextInput style={styles.input} placeholder={t.contactNameHint} placeholderTextColor={Colors.mutedForeground} value={name} onChangeText={setName} editable={!loading} />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t.contactEmailLabel}</Text>
              <TextInput style={styles.input} placeholder={t.contactEmailHint} placeholderTextColor={Colors.mutedForeground} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" editable={!loading} />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t.contactSubjectLabel}</Text>
              <TextInput style={styles.input} placeholder={t.contactSubjectHint} placeholderTextColor={Colors.mutedForeground} value={subject} onChangeText={setSubject} editable={!loading} />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t.contactMessageLabel}</Text>
              <TextInput style={[styles.input, styles.textArea]} placeholder={t.contactMessageHint} placeholderTextColor={Colors.mutedForeground} value={message} onChangeText={setMessage} multiline numberOfLines={5} textAlignVertical="top" editable={!loading} />
            </View>
            <TouchableOpacity style={[styles.submitButton, loading && styles.submitButtonDisabled]} onPress={handleSubmit} disabled={loading}>
              <Text style={styles.submitButtonText}>{loading ? 'Sending...' : t.contactSendButton}</Text>
            </TouchableOpacity>
            <Text style={styles.privacyNote}>{t.contactPrivacyNote}</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ContactInfoItem({ icon, title, content }: { icon: string; title: string; content: string }) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.infoIconContainer}>
        <Ionicons name={icon as any} size={24} color={Colors.primary} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoText}>{content}</Text>
      </View>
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
  header: { padding: 16, paddingTop: 40 },
  title: { fontSize: 36, fontWeight: '700', color: Colors.foreground, marginBottom: 16 },
  subtitle: { fontSize: 16, color: Colors.mutedForeground, lineHeight: 24 },
  section: { paddingHorizontal: 16, marginBottom: 24 },
  infoCard: { padding: 24, borderRadius: 16, borderWidth: 1, borderColor: Colors.border + '80', backgroundColor: Colors.card + '80' },
  infoCardTitle: { fontSize: 20, fontWeight: '700', color: Colors.foreground, marginBottom: 24 },
  infoItem: { flexDirection: 'row', marginBottom: 16 },
  infoIconContainer: { width: 48, height: 48, borderRadius: 10, backgroundColor: Colors.primary + '33', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  infoContent: { flex: 1 },
  infoTitle: { fontSize: 14, fontWeight: '600', color: Colors.primary, marginBottom: 4 },
  infoText: { fontSize: 14, color: Colors.foreground, lineHeight: 20 },
  quoteCard: { padding: 24, borderRadius: 16, borderWidth: 1, borderColor: Colors.primary + '4D', backgroundColor: Colors.primary + '1A' },
  quoteText: { fontSize: 16, fontStyle: 'italic', color: Colors.mutedForeground, lineHeight: 24, marginBottom: 12 },
  quoteAuthor: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  formCard: { padding: 24, borderRadius: 16, borderWidth: 1, borderColor: Colors.border + '80', backgroundColor: Colors.card + '80' },
  formTitle: { fontSize: 20, fontWeight: '700', color: Colors.foreground, marginBottom: 24 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, color: Colors.foreground, marginBottom: 8, fontWeight: '500' },
  input: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border + '80', borderRadius: 12, padding: 16, fontSize: 16, color: Colors.foreground },
  textArea: { height: 120, paddingTop: 16 },
  submitButton: { backgroundColor: Colors.primary, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: { color: Colors.foreground, fontSize: 16, fontWeight: '600' },
  privacyNote: { fontSize: 12, color: Colors.mutedForeground, marginTop: 16 },
});
