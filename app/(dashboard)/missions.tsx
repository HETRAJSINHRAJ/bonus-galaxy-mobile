// Import the native mission screen implementation
import MissionsNativeScreen from './missions-native';

export default function MissionsScreen() {
  // Use the native implementation instead of WebView for now
  // This provides a better user experience while the API is being deployed
  return <MissionsNativeScreen />;
}

