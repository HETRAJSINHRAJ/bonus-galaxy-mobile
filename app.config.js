import 'dotenv/config';

export default {
  expo: {
    name: "Bonus Galaxy",
    slug: "bonus-galaxy-mobile",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/bonus-galaxy-logo.png",
    scheme: "bonusgalaxymobile",
    userInterfaceStyle: "dark",
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.bonusgalaxy.mobile"
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#0A1628",
        foregroundImage: "./assets/images/bonus-galaxy-logo.png"
      },
      package: "com.bonusgalaxy.mobile",
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false
    },
    web: {
      output: "static",
      favicon: "./assets/images/bonus-galaxy-logo.png"
    },
    plugins: [
      "expo-router",
      "expo-secure-store",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/bonus-galaxy-logo.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#0A1628",
          dark: {
            backgroundColor: "#0A1628"
          }
        }
      ]
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true
    },
    extra: {
      router: {
        origin: false
      },
      eas: {
        projectId: "ec144b4c-698e-4fa7-86c1-32dc5013e612"
      },
      // Explicitly expose environment variables
      clerkPublishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY,
      apiUrl: process.env.EXPO_PUBLIC_API_URL,
      stripePublishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY,
      appName: process.env.EXPO_PUBLIC_APP_NAME,
      appUrl: process.env.EXPO_PUBLIC_APP_URL
    }
  }
};