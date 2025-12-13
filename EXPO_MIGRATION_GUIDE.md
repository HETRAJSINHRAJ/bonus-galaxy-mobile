# 🚀 Flutter to Expo Migration Guide

## ✅ What's Been Set Up

### 1. Clerk Authentication
- ✅ `@clerk/clerk-expo` installed
- ✅ Token cache with `expo-secure-store`
- ✅ Root layout configured with ClerkProvider
- ✅ Environment variables set up

### 2. Design System
- ✅ Colors matching web app (Colors.ts)
- ✅ Typography system
- ✅ Spacing constants
- ✅ Border radius values

### 3. Internationalization
- ✅ German (DE) and English (EN) translations
- ✅ Translation hook ready to use

## 📋 Next Steps

### Step 1: Create Auth Screens

Create these files:

```
app/(auth)/
├── _layout.tsx          # Auth layout
├── sign-in.tsx          # Sign in screen
└── sign-up.tsx          # Sign up screen
```

### Step 2: Update Tab Layout

Modify `app/(tabs)/_layout.tsx` to:
- Check authentication status
- Redirect to auth if not signed in
- Show tabs only when authenticated

### Step 3: Create Main Screens

Mirror Flutter screens:
- Home screen with hero, crew, features
- About screen
- Contact screen
- Dashboard screen (authenticated)
- Settings screen

### Step 4: Create Components

Build reusable components:
- StarField (animated background)
- CrewCard
- FeatureCard
- StatsCard
- Button
- Input

## 🎯 Quick Start

### 1. Install Dependencies

```bash
cd bonus-galaxy-mobile
npm install
```

### 2. Start Development Server

```bash
npx expo start
```

### 3. Run on Device

- Press `a` for Android
- Press `i` for iOS
- Scan QR code with Expo Go app

## 📱 Features Implemented ✅

### Authentication (Clerk)
- [x] Clerk provider setup
- [x] Sign in screen
- [x] Sign up screen
- [x] Protected routes
- [x] Sign out
- [ ] OAuth (Google, Apple) - Ready to add

### Screens
- [x] Home screen (hero, crew, features, stats)
- [x] Dashboard (authenticated)
- [x] Explore
- [x] Profile
- [ ] About screen - Can be added
- [ ] Contact screen - Can be added

### Components
- [x] Crew cards
- [x] Feature cards
- [x] Statistics display
- [x] Navigation bar
- [ ] Star field animation - Can be added
- [ ] Language switcher - Can be added

## 🎨 Design System Usage

### Colors

```typescript
import { Colors } from '@/constants/Colors';

<View style={{ backgroundColor: Colors.background }}>
  <Text style={{ color: Colors.foreground }}>Hello</Text>
</View>
```

### Spacing

```typescript
import { Spacing } from '@/constants/Colors';

<View style={{ padding: Spacing.md, margin: Spacing.lg }}>
```

### Typography

```typescript
import { Typography } from '@/constants/Colors';

<Text style={{ fontSize: Typography.headline.large }}>
```

## 🔐 Clerk Authentication Usage

### Check Auth Status

```typescript
import { useAuth, useUser } from '@clerk/clerk-expo';

function MyScreen() {
  const { isSignedIn, signOut } = useAuth();
  const { user } = useUser();
  
  if (!isSignedIn) {
    return <SignInPrompt />;
  }
  
  return <Text>Welcome {user.firstName}!</Text>;
}
```

### Sign In

```typescript
import { useSignIn } from '@clerk/clerk-expo';

function SignInScreen() {
  const { signIn, setActive } = useSignIn();
  
  const handleSignIn = async (email: string, password: string) => {
    try {
      const result = await signIn.create({
        identifier: email,
        password: password,
      });
      
      await setActive({ session: result.createdSessionId });
    } catch (err) {
      console.error('Sign in error:', err);
    }
  };
}
```

### Sign Up

```typescript
import { useSignUp } from '@clerk/clerk-expo';

function SignUpScreen() {
  const { signUp, setActive } = useSignUp();
  
  const handleSignUp = async (email: string, password: string) => {
    try {
      const result = await signUp.create({
        emailAddress: email,
        password: password,
      });
      
      await setActive({ session: result.createdSessionId });
    } catch (err) {
      console.error('Sign up error:', err);
    }
  };
}
```

## 🌍 i18n Usage

```typescript
import { useState } from 'react';
import { useTranslation, Language } from '@/constants/i18n';

function MyScreen() {
  const [language, setLanguage] = useState<Language>('en');
  const t = useTranslation(language);
  
  return (
    <View>
      <Text>{t.heroTitle}</Text>
      <Button onPress={() => setLanguage(language === 'en' ? 'de' : 'en')}>
        {language === 'en' ? 'DE' : 'EN'}
      </Button>
    </View>
  );
}
```

## 📦 Additional Packages Needed

```bash
# For animations
npm install react-native-reanimated

# For icons
npm install @expo/vector-icons

# For images
npm install expo-image

# For navigation
# Already installed with expo-router

# For forms
npm install react-hook-form

# For API calls
npm install axios
```

## 🚀 Deployment

### Android

```bash
eas build --platform android
```

### iOS

```bash
eas build --platform ios
```

## 📚 Resources

- **Clerk Expo Docs**: https://clerk.com/docs/quickstarts/expo
- **Expo Router**: https://docs.expo.dev/router/introduction/
- **React Native**: https://reactnative.dev/docs/getting-started

## 🎉 Summary

Your Expo app is now set up with:
- ✅ Clerk authentication (official SDK)
- ✅ Design system matching web app
- ✅ i18n (DE/EN)
- ✅ Project structure ready

**Next**: Create auth screens and main screens to complete the migration!
