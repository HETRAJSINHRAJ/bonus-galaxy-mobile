import { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Image } from 'react-native';
import { useSignUp, useSSO } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Colors, Spacing, BorderRadius } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';

// Required for OAuth
WebBrowser.maybeCompleteAuthSession();

export default function SignUpScreen() {
  const { signUp, setActive, isLoaded } = useSignUp();
  const router = useRouter();
  const { t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

  // OAuth with Google
  const { startSSOFlow: startGoogleSSO } = useSSO();
  
  // OAuth with Apple
  const { startSSOFlow: startAppleSSO } = useSSO();

  const handleSignUp = async () => {
    if (!isLoaded) return;
    
    // Validation
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    if (!password.trim()) {
      setError('Please enter a password');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      await signUp.create({ 
        emailAddress: email.trim(), 
        password: password,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
      });

      // Send email verification code
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setPendingVerification(true);
    } catch (err: any) {
      console.error('Sign up error:', err);
      const errorMessage = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Failed to create account';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!isLoaded) return;
    if (!verificationCode.trim()) {
      setError('Please enter the verification code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await signUp.attemptEmailAddressVerification({
        code: verificationCode.trim(),
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        router.replace('/(dashboard)');
      } else {
        console.log('Verification requires additional steps:', result.status);
        setError('Verification incomplete. Please try again.');
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      const errorMessage = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Invalid verification code';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!isLoaded) return;
    setLoading(true);
    setError('');

    try {
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setError(''); // Clear any previous error
    } catch (err: any) {
      console.error('Resend code error:', err);
      setError('Failed to resend code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthSignUp = useCallback(async (strategy: 'oauth_google' | 'oauth_apple') => {
    if (!isLoaded) return;
    
    setOauthLoading(strategy);
    setError('');

    try {
      const redirectUrl = Linking.createURL('/');
      
      const startSSO = strategy === 'oauth_google' ? startGoogleSSO : startAppleSSO;
      
      const { createdSessionId, setActive: ssoSetActive } = await startSSO({
        strategy,
        redirectUrl,
      });

      if (createdSessionId) {
        await ssoSetActive!({ session: createdSessionId });
        router.replace('/(dashboard)');
      }
    } catch (err: any) {
      console.error(`${strategy} sign up error:`, err);
      const errorMessage = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || `Failed to sign up with ${strategy === 'oauth_google' ? 'Google' : 'Apple'}`;
      setError(errorMessage);
    } finally {
      setOauthLoading(null);
    }
  }, [isLoaded, startGoogleSSO, startAppleSSO, router]);

  // Verification Screen
  if (pendingVerification) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <StarField />
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backButton} onPress={() => setPendingVerification(false)}>
            <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons name="mail" size={48} color={Colors.primary} />
            </View>
            <Text style={styles.title}>Verify your email</Text>
            <Text style={styles.subtitle}>We sent a verification code to</Text>
            <Text style={styles.emailHighlight}>{email}</Text>
          </View>

          <View style={styles.form}>
            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={20} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Verification Code</Text>
              <TextInput
                style={[styles.inputSimple, styles.codeInput]}
                placeholder="Enter 6-digit code"
                placeholderTextColor={Colors.mutedForeground}
                value={verificationCode}
                onChangeText={setVerificationCode}
                keyboardType="number-pad"
                maxLength={6}
                editable={!loading}
                autoFocus
              />
            </View>

            <TouchableOpacity 
              style={[styles.button, loading && styles.buttonDisabled]} 
              onPress={handleVerifyEmail} 
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.foreground} />
              ) : (
                <Text style={styles.buttonText}>Verify Email</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.linkButton} onPress={handleResendCode} disabled={loading}>
              <Text style={styles.linkText}>Didn't receive the code? <Text style={styles.linkTextBold}>Resend</Text></Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <StarField />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <Image source={require('@/assets/images/bonus-galaxy-logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.title}>{t.signUp}</Text>
          <Text style={styles.subtitle}>Join the Galactic Expedition</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* OAuth Buttons */}
          <View style={styles.oauthContainer}>
            <TouchableOpacity 
              style={[styles.oauthButton, oauthLoading === 'oauth_google' && styles.oauthButtonLoading]} 
              onPress={() => handleOAuthSignUp('oauth_google')}
              disabled={loading || oauthLoading !== null}
            >
              {oauthLoading === 'oauth_google' ? (
                <ActivityIndicator color={Colors.foreground} size="small" />
              ) : (
                <>
                  <Ionicons name="logo-google" size={20} color={Colors.foreground} />
                  <Text style={styles.oauthButtonText}>Continue with Google</Text>
                </>
              )}
            </TouchableOpacity>

            {Platform.OS === 'ios' && (
              <TouchableOpacity 
                style={[styles.oauthButton, styles.oauthButtonApple, oauthLoading === 'oauth_apple' && styles.oauthButtonLoading]} 
                onPress={() => handleOAuthSignUp('oauth_apple')}
                disabled={loading || oauthLoading !== null}
              >
                {oauthLoading === 'oauth_apple' ? (
                  <ActivityIndicator color="#000" size="small" />
                ) : (
                  <>
                    <Ionicons name="logo-apple" size={20} color="#000" />
                    <Text style={[styles.oauthButtonText, styles.oauthButtonTextApple]}>Continue with Apple</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Name Fields */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>First Name</Text>
              <TextInput 
                style={styles.inputSimple} 
                placeholder="John" 
                placeholderTextColor={Colors.mutedForeground} 
                value={firstName} 
                onChangeText={setFirstName} 
                autoComplete="given-name"
                editable={!loading && !oauthLoading} 
              />
            </View>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>Last Name</Text>
              <TextInput 
                style={styles.inputSimple} 
                placeholder="Doe" 
                placeholderTextColor={Colors.mutedForeground} 
                value={lastName} 
                onChangeText={setLastName} 
                autoComplete="family-name"
                editable={!loading && !oauthLoading} 
              />
            </View>
          </View>

          {/* Email Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t.email} <Text style={styles.required}>*</Text></Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color={Colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor={Colors.mutedForeground}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                editable={!loading && !oauthLoading}
              />
            </View>
          </View>

          {/* Password Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t.password} <Text style={styles.required}>*</Text></Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color={Colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="••••••••"
                placeholderTextColor={Colors.mutedForeground}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoComplete="new-password"
                editable={!loading && !oauthLoading}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={Colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <Text style={styles.hint}>Must be at least 8 characters</Text>
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity 
            style={[styles.button, (loading || oauthLoading) && styles.buttonDisabled]} 
            onPress={handleSignUp} 
            disabled={loading || oauthLoading !== null}
          >
            {loading ? (
              <ActivityIndicator color={Colors.foreground} />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          {/* Terms */}
          <Text style={styles.terms}>
            By signing up, you agree to our{' '}
            <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>

          {/* Sign In Link */}
          <TouchableOpacity style={styles.linkButton} onPress={() => router.push('/(auth)/sign-in')} disabled={loading || oauthLoading !== null}>
            <Text style={styles.linkText}>{t.haveAccount} <Text style={styles.linkTextBold}>{t.signIn}</Text></Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Secured by <Text style={styles.footerTextBold}>Clerk</Text></Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg },
  backButton: { position: 'absolute', top: Spacing.xl, left: 0, padding: Spacing.sm, zIndex: 10 },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  logo: { width: 64, height: 64, marginBottom: Spacing.md },
  iconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  title: { fontSize: 32, fontWeight: '700', color: Colors.foreground, marginBottom: Spacing.xs },
  subtitle: { fontSize: 16, color: Colors.mutedForeground },
  emailHighlight: { fontSize: 16, color: Colors.primary, fontWeight: '600', marginTop: Spacing.xs },
  form: { width: '100%' },
  
  // OAuth
  oauthContainer: { gap: Spacing.md, marginBottom: Spacing.lg },
  oauthButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: Spacing.sm,
    backgroundColor: Colors.card, 
    borderWidth: 1, 
    borderColor: Colors.border, 
    borderRadius: BorderRadius.md, 
    padding: Spacing.md,
  },
  oauthButtonApple: { backgroundColor: '#fff' },
  oauthButtonLoading: { opacity: 0.7 },
  oauthButtonText: { color: Colors.foreground, fontSize: 16, fontWeight: '500' },
  oauthButtonTextApple: { color: '#000' },
  
  // Divider
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.lg },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { color: Colors.mutedForeground, paddingHorizontal: Spacing.md, fontSize: 14 },
  
  // Inputs
  row: { flexDirection: 'row', gap: Spacing.md },
  halfWidth: { flex: 1 },
  inputGroup: { marginBottom: Spacing.md },
  label: { fontSize: 14, color: Colors.foreground, marginBottom: Spacing.sm, fontWeight: '500' },
  required: { color: Colors.error },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md },
  inputIcon: { paddingLeft: Spacing.md },
  input: { flex: 1, padding: Spacing.md, fontSize: 16, color: Colors.foreground },
  inputSimple: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, fontSize: 16, color: Colors.foreground },
  codeInput: { textAlign: 'center', fontSize: 24, letterSpacing: 8 },
  passwordInput: { paddingRight: 48 },
  eyeButton: { position: 'absolute', right: Spacing.md, padding: Spacing.xs },
  hint: { fontSize: 12, color: Colors.mutedForeground, marginTop: Spacing.xs },
  
  // Button
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.md },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.foreground, fontSize: 16, fontWeight: '600' },
  
  // Terms
  terms: { fontSize: 12, color: Colors.mutedForeground, textAlign: 'center', marginTop: Spacing.lg, lineHeight: 18 },
  termsLink: { color: Colors.primary },
  
  // Links
  linkButton: { marginTop: Spacing.lg, alignItems: 'center' },
  linkText: { color: Colors.mutedForeground, fontSize: 14 },
  linkTextBold: { color: Colors.primary, fontWeight: '600' },
  
  // Error
  errorContainer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.error + '1A', borderWidth: 1, borderColor: Colors.error + '4D', borderRadius: BorderRadius.sm, padding: Spacing.md, marginBottom: Spacing.lg },
  errorText: { flex: 1, color: Colors.error, fontSize: 14 },
  
  // Footer
  footer: { marginTop: Spacing['2xl'], alignItems: 'center' },
  footerText: { color: Colors.mutedForeground, fontSize: 14 },
  footerTextBold: { fontWeight: '600', color: Colors.foreground },
});
