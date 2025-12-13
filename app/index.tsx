/**
 * Root Index Route
 * 
 * This file ensures that the app starts with the public tabs route
 * instead of redirecting to auth automatically.
 */

import { Redirect } from 'expo-router';

export default function Index() {
  // Always redirect to the tabs (public routes) on app start
  return <Redirect href="/(tabs)" />;
}