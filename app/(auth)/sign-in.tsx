import { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Image } from 'react-native';
import { useSignIn, useSSO } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Colors, Spacing, BorderRadius } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';

// Required for OAuth
WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();
  const { t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OAuth with Google
  const { startSSOFlow: startGoogleSSO } = useSSO();
  
  // OAuth with Apple
  const { startSSOFlow: startAppleSSO } = useSSO();

  const handleSignIn = async () => {
    if (!isLoaded) return;
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const result = await signIn.create({ identifier: email.trim(), password: password });
      
      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        router.replace('/(dashboard)');
      } else {
        // Handle additional steps if needed (e.g., 2FA)
        console.log('Sign in requires additional steps:', result.status);
        setError('Additional verification required. Please check your email.');
      }
    } catch (err: any) {
      console.error('Sign in error:', err);
      const errorMessage = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Invalid email or password';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthSignIn = useCallback(async (strategy: 'oauth_google' | 'oauth_apple') => {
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
      console.error(`${strategy} sign in error:`, err);
      const errorMessage = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || `Failed to sign in with ${strategy === 'oauth_google' ? 'Google' : 'Apple'}`;
      setError(errorMessage);
    } finally {
      setOauthLoading(null);
    }
  }, [isLoaded, startGoogleSSO, startAppleSSO, router]);

  const handleForgotPassword = () => {
    // Navigate to forgot password or show alert
    router.push('/(auth)/forgot-password' as any);
  };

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
          <Text style={styles.title}>{t.signIn}</Text>
          <Text style={styles.subtitle}>Welcome back to Bonus Galaxy</Text>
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
              onPress={() => handleOAuthSignIn('oauth_google')}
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
                onPress={() => handleOAuthSignIn('oauth_apple')}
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

          {/* Email Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t.email}</Text>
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
            <View style={styles.labelRow}>
              <Text style={styles.label}>{t.password}</Text>
              <TouchableOpacity onPress={handleForgotPassword}>
                <Text style={styles.forgotPassword}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color={Colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="••••••••"
                placeholderTextColor={Colors.mutedForeground}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoComplete="password"
                editable={!loading && !oauthLoading}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={Colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Sign In Button */}
          <TouchableOpacity 
            style={[styles.button, (loading || oauthLoading) && styles.buttonDisabled]} 
            onPress={handleSignIn} 
            disabled={loading || oauthLoading !== null}
          >
            {loading ? (
              <ActivityIndicator color={Colors.foreground} />
            ) : (
              <Text style={styles.buttonText}>{t.signIn}</Text>
            )}
          </TouchableOpacity>

          {/* Sign Up Link */}
          <TouchableOpacity style={styles.linkButton} onPress={() => router.push('/(auth)/sign-up')} disabled={loading || oauthLoading !== null}>
            <Text style={styles.linkText}>{t.noAccount} <Text style={styles.linkTextBold}>{t.signUp}</Text></Text>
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
  title: { fontSize: 32, fontWeight: '700', color: Colors.foreground, marginBottom: Spacing.xs },
  subtitle: { fontSize: 16, color: Colors.mutedForeground },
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
  inputGroup: { marginBottom: Spacing.lg },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  label: { fontSize: 14, color: Colors.foreground, fontWeight: '500' },
  forgotPassword: { fontSize: 14, color: Colors.primary, fontWeight: '500' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md },
  inputIcon: { paddingLeft: Spacing.md },
  input: { flex: 1, padding: Spacing.md, fontSize: 16, color: Colors.foreground },
  passwordInput: { paddingRight: 48 },
  eyeButton: { position: 'absolute', right: Spacing.md, padding: Spacing.xs },
  
  // Button
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.sm },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.foreground, fontSize: 16, fontWeight: '600' },
  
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
