import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@clerk/clerk-expo';

import { Colors } from '@/constants/Colors';
import { useLanguage } from '@/contexts/LanguageContext';

const MISSIONS_URL = process.env.EXPO_PUBLIC_MISSIONS_URL || 'https://bonus-galaxy-demo.vercel.app/missions-external';

console.log('Mission URL:', MISSIONS_URL);
console.log('Environment:', process.env.EXPO_PUBLIC_MISSIONS_URL);

export default function MissionsScreen() {
  const { t } = useLanguage();
  const { getToken } = useAuth();
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadTimeout, setLoadTimeout] = useState<NodeJS.Timeout | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Add timeout for loading - increased to 30 seconds for complex pages
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        console.log('WebView loading timeout - but this might be normal for complex pages');
        setLoading(false);
        // Don't set error since the page might still be working
      }
    }, 30000); // 30 second timeout

    setLoadTimeout(timeout);

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [loading]);

  const handleLoadStart = () => {
    console.log('WebView load started:', MISSIONS_URL);
    setLoading(true);
    setError(false);
  };

  const handleLoadEnd = () => {
    console.log('WebView load ended successfully');
    setLoading(false);
    setError(false); // Clear any previous errors
    if (loadTimeout) {
      clearTimeout(loadTimeout);
      setLoadTimeout(null);
    }
  };

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.log('WebView error:', nativeEvent);
    setLoading(false);
    setError(true);
    if (loadTimeout) {
      clearTimeout(loadTimeout);
      setLoadTimeout(null);
    }
  };

  const handleHttpError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.log('WebView HTTP error:', nativeEvent);
    if (nativeEvent.statusCode >= 400) {
      setLoading(false);
      setError(true);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setError(false);
    webViewRef.current?.reload();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleRetry = () => {
    setError(false);
    setLoading(true);
    webViewRef.current?.reload();
  };

  const testConnectivity = async () => {
    try {
      console.log('Testing connectivity to:', MISSIONS_URL);
      
      // Test with GET instead of HEAD
      const response = await fetch(MISSIONS_URL, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
      });
      
      console.log('Connectivity test result:', response.status, response.statusText);
      console.log('Response headers:', response.headers);
      
      if (response.ok) {
        const text = await response.text();
        console.log('Response preview:', text.substring(0, 200));
      }
      
      return response.ok;
    } catch (error) {
      console.log('Connectivity test failed:', error);
      return false;
    }
  };

  // Get auth token on mount
  useEffect(() => {
    const getAuthToken = async () => {
      try {
        const token = await getToken();
        setAuthToken(token);
        console.log('Auth token obtained:', token ? 'Yes' : 'No');
      } catch (error) {
        console.log('Failed to get auth token:', error);
      }
    };
    
    getAuthToken();
    testConnectivity();
  }, []);

  if (error) {
    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.errorContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          <View style={styles.errorContent}>
            <Ionicons name="warning-outline" size={64} color={Colors.destructive} />
            <Text style={styles.errorTitle}>{t.missionError}</Text>
            <Text style={styles.errorSubtitle}>
              Could not load missions from:
            </Text>
            <Text style={styles.urlText}>
              {MISSIONS_URL}
            </Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
                <Ionicons name="refresh-outline" size={20} color={Colors.background} />
                <Text style={styles.retryButtonText}>{t.retryMissions}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.retryButton, { backgroundColor: Colors.secondary, marginTop: 8 }]} 
                onPress={testConnectivity}
              >
                <Ionicons name="globe-outline" size={20} color={Colors.background} />
                <Text style={styles.retryButtonText}>Test URL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>{t.loadingMissions}</Text>
          <Text style={styles.urlDebugText}>
            Loading: {MISSIONS_URL}
          </Text>
        </View>
      )}
      
      <WebView
        ref={webViewRef}
        source={{ 
          uri: MISSIONS_URL,
          headers: authToken ? {
            'Authorization': `Bearer ${authToken}`,
            'Cookie': `__session=${authToken}`,
          } : {}
        }}
        style={styles.webview}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        onHttpError={handleHttpError}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={false}
        mixedContentMode="compatibility"
        cacheEnabled={true}
        thirdPartyCookiesEnabled={true}
        sharedCookiesEnabled={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        scalesPageToFit={true}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        userAgent="Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36"
        onLoadProgress={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.log('WebView load progress:', nativeEvent.progress);
          if (nativeEvent.progress > 0.8) {
            // Page is mostly loaded, hide loading indicator
            setLoading(false);
          }
        }}
        injectedJavaScript={authToken ? `
          // Set session token in localStorage for Clerk
          localStorage.setItem('clerk-session', '${authToken}');
          
          // Also try setting it as a cookie
          document.cookie = '__session=${authToken}; path=/; domain=.bonus-galaxy-demo.vercel.app';
          
          console.log('Auth token injected into WebView');
          true;
        ` : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  webview: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.foreground,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorContent: {
    alignItems: 'center',
    maxWidth: 300,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.foreground,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 16,
    color: Colors.muted,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  retryButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  urlText: {
    fontSize: 12,
    color: Colors.muted,
    textAlign: 'center',
    marginBottom: 16,
    fontFamily: 'monospace',
    backgroundColor: Colors.card + '40',
    padding: 8,
    borderRadius: 4,
  },
  urlDebugText: {
    fontSize: 12,
    color: Colors.muted,
    textAlign: 'center',
    marginTop: 8,
    fontFamily: 'monospace',
  },
  buttonContainer: {
    marginTop: 8,
  },
});