import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useSignIn } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius } from '@/constants/Colors';
import { StarField } from '@/components/StarField';

export default function ForgotPasswordScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [step, setStep] = useState<'email' | 'code' | 'password'>('email');
  const [showPassword, setShowPassword] = useState(false);

  const handleSendCode = async () => {
    if (!isLoaded) return;
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: email.trim(),
      });
      setStep('code');
      setSuccess('Verification code sent to your email');
    } catch (err: any) {
      console.error('Send code error:', err);
      const errorMessage = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Failed to send verification code';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!isLoaded) return;
    if (!code.trim()) {
      setError('Please enter the verification code');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: code.trim(),
      });

      if (result.status === 'needs_new_password') {
        setStep('password');
        setSuccess('Code verified! Enter your new password');
      }
    } catch (err: any) {
      console.error('Verify code error:', err);
      const errorMessage = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Invalid verification code';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!isLoaded) return;
    if (!newPassword.trim()) {
      setError('Please enter a new password');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await signIn.resetPassword({
        password: newPassword,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        router.replace('/(dashboard)');
      }
    } catch (err: any) {
      console.error('Reset password error:', err);
      const errorMessage = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Failed to reset password';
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
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: email.trim(),
      });
      setSuccess('New verification code sent');
    } catch (err: any) {
      console.error('Resend code error:', err);
      setError('Failed to resend code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 'email':
        return (
          <>
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <Ionicons name="key" size={48} color={Colors.primary} />
              </View>
              <Text style={styles.title}>Forgot Password?</Text>
              <Text style={styles.subtitle}>Enter your email and we'll send you a code to reset your password</Text>
            </View>

            <View style={styles.form}>
              {error ? (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle" size={20} color={Colors.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email Address</Text>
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
                    editable={!loading}
                    autoFocus
                  />
                </View>
              </View>

              <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleSendCode} 
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.foreground} />
                ) : (
                  <Text style={styles.buttonText}>Send Reset Code</Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        );

      case 'code':
        return (
          <>
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <Ionicons name="mail" size={48} color={Colors.primary} />
              </View>
              <Text style={styles.title}>Check your email</Text>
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

              {success ? (
                <View style={styles.successContainer}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  <Text style={styles.successText}>{success}</Text>
                </View>
              ) : null}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Verification Code</Text>
                <TextInput
                  style={[styles.inputSimple, styles.codeInput]}
                  placeholder="Enter 6-digit code"
                  placeholderTextColor={Colors.mutedForeground}
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  editable={!loading}
                  autoFocus
                />
              </View>

              <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleVerifyCode} 
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.foreground} />
                ) : (
                  <Text style={styles.buttonText}>Verify Code</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.linkButton} onPress={handleResendCode} disabled={loading}>
                <Text style={styles.linkText}>Didn't receive the code? <Text style={styles.linkTextBold}>Resend</Text></Text>
              </TouchableOpacity>
            </View>
          </>
        );

      case 'password':
        return (
          <>
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <Ionicons name="lock-closed" size={48} color={Colors.primary} />
              </View>
              <Text style={styles.title}>Set New Password</Text>
              <Text style={styles.subtitle}>Create a strong password for your account</Text>
            </View>

            <View style={styles.form}>
              {error ? (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle" size={20} color={Colors.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {success ? (
                <View style={styles.successContainer}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  <Text style={styles.successText}>{success}</Text>
                </View>
              ) : null}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>New Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color={Colors.mutedForeground} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.passwordInput]}
                    placeholder="••••••••"
                    placeholderTextColor={Colors.mutedForeground}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showPassword}
                    autoComplete="new-password"
                    editable={!loading}
                    autoFocus
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                    <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={Colors.mutedForeground} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.hint}>Must be at least 8 characters</Text>
              </View>

              <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleResetPassword} 
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.foreground} />
                ) : (
                  <Text style={styles.buttonText}>Reset Password</Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        );
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <StarField />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backButton} onPress={() => step === 'email' ? router.back() : setStep('email')}>
          <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
        </TouchableOpacity>

        {renderStep()}

        <TouchableOpacity style={styles.linkButton} onPress={() => router.push('/(auth)/sign-in')}>
          <Text style={styles.linkText}>Remember your password? <Text style={styles.linkTextBold}>Sign In</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg },
  backButton: { position: 'absolute', top: Spacing.xl, left: 0, padding: Spacing.sm, zIndex: 10 },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  iconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  title: { fontSize: 28, fontWeight: '700', color: Colors.foreground, marginBottom: Spacing.xs, textAlign: 'center' },
  subtitle: { fontSize: 16, color: Colors.mutedForeground, textAlign: 'center' },
  emailHighlight: { fontSize: 16, color: Colors.primary, fontWeight: '600', marginTop: Spacing.xs },
  form: { width: '100%' },
  
  // Inputs
  inputGroup: { marginBottom: Spacing.lg },
  label: { fontSize: 14, color: Colors.foreground, marginBottom: Spacing.sm, fontWeight: '500' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md },
  inputIcon: { paddingLeft: Spacing.md },
  input: { flex: 1, padding: Spacing.md, fontSize: 16, color: Colors.foreground },
  inputSimple: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, fontSize: 16, color: Colors.foreground },
  codeInput: { textAlign: 'center', fontSize: 24, letterSpacing: 8 },
  passwordInput: { paddingRight: 48 },
  eyeButton: { position: 'absolute', right: Spacing.md, padding: Spacing.xs },
  hint: { fontSize: 12, color: Colors.mutedForeground, marginTop: Spacing.xs },
  
  // Button
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.sm },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.foreground, fontSize: 16, fontWeight: '600' },
  
  // Links
  linkButton: { marginTop: Spacing.lg, alignItems: 'center' },
  linkText: { color: Colors.mutedForeground, fontSize: 14 },
  linkTextBold: { color: Colors.primary, fontWeight: '600' },
  
  // Messages
  errorContainer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.error + '1A', borderWidth: 1, borderColor: Colors.error + '4D', borderRadius: BorderRadius.sm, padding: Spacing.md, marginBottom: Spacing.lg },
  errorText: { flex: 1, color: Colors.error, fontSize: 14 },
  successContainer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: '#10B981' + '1A', borderWidth: 1, borderColor: '#10B981' + '4D', borderRadius: BorderRadius.sm, padding: Spacing.md, marginBottom: Spacing.lg },
  successText: { flex: 1, color: '#10B981', fontSize: 14 },
});
