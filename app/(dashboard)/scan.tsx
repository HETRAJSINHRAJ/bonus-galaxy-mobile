import { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from '@clerk/clerk-expo';
import { useRouter, Redirect, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import { StarField } from '@/components/StarField';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReceipts } from '@/hooks/useData';
import { parseReceiptQRCode } from '@/lib/receipt-utils';
import { useCallback } from 'react';

type ScanResult = {
  success: boolean;
  message: string;
  points?: number;
  amount?: number;
};

export default function ScanScreen() {
  const { isSignedIn, isLoaded } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const { scanReceipt } = useReceipts();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [scanFeedback, setScanFeedback] = useState<'idle' | 'detecting' | 'processing' | 'error'>('idle');
  const [scanAttempts, setScanAttempts] = useState(0);
  const [lastScanData, setLastScanData] = useState<string>('');
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);
  const processingRef = useRef(false);
  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScanTimeRef = useRef<number>(0);

  // Reset scan state when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Reset all scan states when returning to this screen
      setScanning(false);
      setResult(null);
      setLoading(false);
      setScanFeedback('idle');
      setScanAttempts(0);
      setLastScanData('');
      setConsecutiveFailures(0);
      processingRef.current = false;
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
        scanTimeoutRef.current = null;
      }
    }, [])
  );

  const steps = [
    { icon: 'camera', title: t.activateCamera, description: t.activateCameraDesc },
    { icon: 'scan', title: t.scanQR, description: t.scanQRDesc },
    { icon: 'checkmark-circle', title: t.automaticRecognition, description: t.automaticRecognitionDesc },
    { icon: 'gift', title: t.receivePoints, description: t.receivePointsDesc },
  ];

  if (isLoaded && !isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  const isQRDataCorrupted = (data: string): boolean => {
    // Check for obvious corruption indicators
    const corruptionIndicators = ['�', '???', '\ufffd', 'null', 'undefined', '\\x', '\0'];
    if (corruptionIndicators.some(indicator => data.includes(indicator))) {
      return true;
    }

    // Check for too short data
    if (data.length < 20) {
      return true;
    }

    // Check for data that's mostly non-printable characters
    const printableChars = data.replace(/[^\x20-\x7E]/g, '').length;
    if (printableChars / data.length < 0.7) {
      return true;
    }

    // Check for data that looks like random noise (too many special characters)
    const specialChars = data.replace(/[a-zA-Z0-9\s]/g, '').length;
    if (specialChars / data.length > 0.6) {
      return true;
    }

    // Check for repeated patterns that suggest scanning errors
    const repeatedPattern = /(.{1,3})\1{5,}/.test(data);
    if (repeatedPattern) {
      return true;
    }

    return false;
  };

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    const currentTime = Date.now();
    
    // Prevent rapid-fire scanning (debounce)
    if (currentTime - lastScanTimeRef.current < 1000) {
      return;
    }
    lastScanTimeRef.current = currentTime;

    // Prevent processing if already processing
    if (processingRef.current) return;
    
    // Increment scan attempts
    const newAttempts = scanAttempts + 1;
    setScanAttempts(newAttempts);
    

    
    // Check for duplicate scans (same data scanned multiple times quickly)
    if (data === lastScanData) {
      setConsecutiveFailures(prev => prev + 1);
      
      // If we've seen the same corrupted data multiple times, it's likely unreadable
      if (consecutiveFailures >= 2) {
        console.log('Consecutive failures detected, triggering unreadable error');
        setResult({
          success: false,
          message: t.qrUnreadableError,
        });
        setScanFeedback('error');
        setScanning(false);
        return;
      }
    } else {
      setConsecutiveFailures(0);
      setLastScanData(data);
    }

    processingRef.current = true;
    setLoading(true);
    setScanFeedback('detecting');

    // Debug log
    console.log('QR Scan Attempt:', scanAttempts + 1, 'Data:', data?.substring(0, 50) + '...', 'Length:', data?.length);

    // Set a timeout for unresponsive scans
    scanTimeoutRef.current = setTimeout(() => {
      if (processingRef.current) {
        console.log('Scan timeout - likely unreadable QR code');
        setResult({
          success: false,
          message: t.qrUnreadableError,
        });
        setScanFeedback('error');
        setLoading(false);
        setScanning(false);
        processingRef.current = false;
      }
    }, 8000); // 8 second timeout

    try {
      // Basic validation
      if (!data || typeof data !== 'string') {
        throw new Error('No QR data received');
      }

      // Check for corrupted data patterns
      if (isQRDataCorrupted(data)) {
        console.log('QR data appears corrupted:', data.substring(0, 100));
        setResult({
          success: false,
          message: t.qrUnreadableError,
        });
        setScanFeedback('error');
        return;
      }

      // Try to parse the QR code locally first
      let parsedData;
      try {
        parsedData = parseReceiptQRCode(data);
        console.log('QR parsed successfully:', parsedData);
        
        // Additional validation to ensure complete parsing
        if (!parsedData.receiptDate || isNaN(parsedData.amount) || parsedData.amount < 0) {
          throw new Error('Incomplete parsing - missing or invalid data');
        }
        
        // Check if essential data is present
        if (!parsedData.qrCodeData || parsedData.qrCodeData.length < 20) {
          throw new Error('Incomplete parsing - insufficient data');
        }
        
      } catch (parseError) {
        console.log('QR parse error - showing unreadable error:', parseError);
        
        // If parseReceiptQRCode fails or parsing is incomplete, show unreadable error
        setResult({
          success: false,
          message: t.qrUnreadableError,
        });
        setScanFeedback('error');
        return;
      }

      setScanFeedback('processing');
      
      // Try to scan with the API
      const scanResult = await scanReceipt(data);
      
      if (scanResult?.success) {
        // Clear timeout on success
        if (scanTimeoutRef.current) {
          clearTimeout(scanTimeoutRef.current);
          scanTimeoutRef.current = null;
        }
        
        setResult({
          success: true,
          message: t.successMessage,
          points: scanResult.points,
          amount: scanResult.amount,
        });
        
        setTimeout(() => {
          router.replace('/(dashboard)?scanSuccess=true');
        }, 1000);
      } else {
        // Handle API errors
        let errorMessage = scanResult?.error || t.errorMessage;
        
        // Map common API errors
        if (errorMessage.includes('bereits erfasst') || errorMessage.includes('already scanned')) {
          errorMessage = t.receiptAlreadyScanned;
        } else if (errorMessage.includes('Mindestbetrag') || errorMessage.includes('minimum')) {
          errorMessage = t.receiptMinimumAmount;
        } else if (errorMessage.includes('Format') || errorMessage.includes('format')) {
          errorMessage = t.qrFormatError;
        } else if (errorMessage.includes('Datum') || errorMessage.includes('date')) {
          errorMessage = t.qrDateError;
        } else if (errorMessage.includes('Betrag') || errorMessage.includes('amount')) {
          errorMessage = t.qrAmountError;
        } else if (errorMessage.includes('unlesbar') || errorMessage.includes('unreadable') || 
                   errorMessage.includes('beschädigt') || errorMessage.includes('damaged') ||
                   errorMessage.includes('corrupt') || errorMessage.includes('illegible')) {
          errorMessage = t.qrUnreadableError;
        } else if (errorMessage.includes('timeout') || errorMessage.includes('network')) {
          errorMessage = t.scanningError;
        }
        
        setResult({
          success: false,
          message: errorMessage,
        });
        setScanFeedback('error');
      }
    } catch (error) {
      console.error('Scan processing error:', error);
      
      // Analyze the error to determine if it's likely a readability issue
      const errorStr = error?.toString().toLowerCase() || '';
      let errorMessage = t.scanningError;
      
      if (errorStr.includes('parse') || errorStr.includes('format') || 
          errorStr.includes('invalid') || errorStr.includes('corrupt') ||
          errorStr.includes('malformed') || errorStr.includes('decode')) {
        errorMessage = t.qrUnreadableError;
      }
      
      setResult({
        success: false,
        message: errorMessage,
      });
      setScanFeedback('error');
    } finally {
      // Clear timeout
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
        scanTimeoutRef.current = null;
      }
      
      setLoading(false);
      setScanning(false);
      
      // Reset processing flag after a delay
      setTimeout(() => {
        processingRef.current = false;
        setScanFeedback('idle');
      }, 1000);
    }
  };

  const startScanner = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        Alert.alert(t.cameraAccess, t.allowCameraAccess);
        return;
      }
    }
    setScanning(true);
    setResult(null);
    setScanAttempts(0);
    setLastScanData('');
    setConsecutiveFailures(0);
    setScanFeedback('idle');
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }

    // Auto-trigger unreadable error after 15 seconds of no successful scan
    scanTimeoutRef.current = setTimeout(() => {
      if (scanning && !result) {
        console.log('Auto-triggering unreadable error after timeout');
        setResult({
          success: false,
          message: t.qrUnreadableError,
        });
        setScanFeedback('error');
        setScanning(false);
      }
    }, 15000);
  };

  const handleCantScan = () => {
    setResult({
      success: false,
      message: t.qrUnreadableError,
    });
    setScanFeedback('error');
    setScanning(false);
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }
  };



  return (
    <View style={styles.container}>
        <StarField />
        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
        {/* Hero Header */}
        <View style={styles.heroHeader}>
          <View style={styles.heroGradient} />
          <View style={styles.heroGradient2} />
          <View style={styles.heroContent}>
            <View style={styles.heroIconContainer}>
              <LinearGradient
                colors={['#6366F1', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroIconGradient}
              >
                <Ionicons name="scan" size={32} color="#fff" />
              </LinearGradient>
            </View>
            <Text style={styles.heroTitle}>{t.scanQRCode}</Text>
            <Text style={styles.heroSubtitle}>{t.scanSubtitle}</Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* Scanner Area */}
          {!scanning && !result && (
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.scannerSection}
            >
              <View style={styles.scannerPlaceholder}>
                <LinearGradient
                  colors={['#6366F1', '#8B5CF6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.scannerIconGradient}
                >
                  <Ionicons name="scan-outline" size={64} color="#fff" />
                </LinearGradient>
              </View>
              <Text style={styles.scannerTitle}>{t.readyToScan}</Text>
              <Text style={styles.scannerSubtitle}>{t.tapToActivateCamera}</Text>
              <LinearGradient
                colors={['#6366F1', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.startButton}
              >
                <TouchableOpacity style={styles.startButtonInner} onPress={startScanner}>
                  <Ionicons name="camera" size={20} color="#fff" />
                  <Text style={styles.startButtonText}>{t.startScanner}</Text>
                </TouchableOpacity>
              </LinearGradient>
            </LinearGradient>
          )}

          {scanning && !result && (
            <View style={styles.cameraContainer}>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={loading ? undefined : handleBarCodeScanned}
              >
                <View style={styles.cameraOverlay}>
                  <View style={styles.scanFrame}>
                    <View style={[styles.corner, styles.cornerTL]} />
                    <View style={[styles.corner, styles.cornerTR]} />
                    <View style={[styles.corner, styles.cornerBL]} />
                    <View style={[styles.corner, styles.cornerBR]} />
                  </View>
                  
                  {/* Visual feedback overlay */}
                  <View style={styles.feedbackOverlay}>
                    {scanFeedback === 'detecting' && !loading && (
                      <View style={styles.detectingFeedback}>
                        <Ionicons name="scan" size={24} color="#fff" />
                        <Text style={styles.feedbackText}>{t.qrCodeDetected}</Text>
                      </View>
                    )}
                    
                    {(scanFeedback === 'processing' || loading) && (
                      <View style={styles.processingFeedback}>
                        <ActivityIndicator size="large" color="#fff" />
                        <Text style={styles.feedbackText}>{t.processingReceipt}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </CameraView>
              
              {/* Scan attempts counter and help */}
              {scanAttempts > 3 && (
                <View style={styles.helpSection}>
                  <Text style={styles.helpTitle}>{t.scanningTrouble}</Text>
                  <Text style={styles.helpSubtitle}>{t.scanningTips}</Text>
                  <Text style={styles.helpText}>{t.betterLighting}</Text>
                  <Text style={styles.helpText}>{t.flatSurface}</Text>
                  <Text style={styles.helpText}>{t.adjustDistance}</Text>
                  <Text style={styles.helpText}>{t.tapToFocus}</Text>
                  
                  <TouchableOpacity 
                    style={styles.unreadableTestButton} 
                    onPress={handleCantScan}
                  >
                    <Ionicons name="warning" size={16} color="#FF6B6B" />
                    <Text style={styles.unreadableTestButtonText}>QR code unreadable?</Text>
                  </TouchableOpacity>
                  

                </View>
              )}
              
              <View style={styles.cameraButtons}>
                <TouchableOpacity style={styles.cantScanButton} onPress={handleCantScan}>
                  <Ionicons name="help-circle" size={16} color="#FF6B6B" />
                  <Text style={styles.cantScanButtonText}>Can't scan?</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setScanning(false)}>
                  <Text style={styles.cancelButtonText}>{t.cancel}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {result && (
            <View style={styles.resultCard}>
              <View style={[styles.resultIcon, result.success ? styles.successIcon : styles.errorIcon]}>
                <Ionicons name={result.success ? "checkmark-circle" : "close-circle"} size={64} color={result.success ? "#10B981" : Colors.error} />
              </View>
              <Text style={styles.resultTitle}>{result.success ? t.successful : t.error}</Text>
              <Text style={styles.resultMessage}>{result.message}</Text>
              {result.amount && <Text style={styles.resultAmount}>{t.amount}: €{result.amount.toFixed(2)}</Text>}
              {result.points && <Text style={styles.resultPoints}>+{result.points} {t.points}</Text>}
              {result.success ? (
                <View style={styles.redirecting}>
                  <ActivityIndicator size="small" color={Colors.mutedForeground} />
                  <Text style={styles.redirectingText}>{t.redirectingToDashboard}</Text>
                </View>
              ) : (
                <TouchableOpacity style={styles.retryButton} onPress={() => {
                  // Reset all scan states for a fresh start
                  setResult(null);
                  setScanning(false);
                  setLoading(false);
                  setScanFeedback('idle');
                  setScanAttempts(0);
                  setLastScanData('');
                  setConsecutiveFailures(0);
                  processingRef.current = false;
                  if (scanTimeoutRef.current) {
                    clearTimeout(scanTimeoutRef.current);
                    scanTimeoutRef.current = null;
                  }
                }}>
                  <Text style={styles.retryButtonText}>{t.tryAgain}</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* How it works */}
          {!scanning && !result && (
            <View style={styles.stepsSection}>
              <View style={styles.stepsHeader}>
                <View style={styles.stepsIconContainer}>
                  <Ionicons name="scan" size={16} color="#6366F1" />
                </View>
                <Text style={styles.stepsTitle}>{t.howItWorks}</Text>
              </View>
              <View style={styles.stepsGrid}>
                {steps.map((step, index) => (
                  <TouchableOpacity key={index} style={styles.stepItem} activeOpacity={0.8}>
                    <LinearGradient
                      colors={['#6366F1', '#8B5CF6']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.stepIconGradient}
                    >
                      <Ionicons name={step.icon as any} size={20} color="#fff" />
                    </LinearGradient>
                    <View style={styles.stepContent}>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                      <Text style={styles.stepDesc}>{step.description}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Points Info */}
          {!scanning && !result && (
            <LinearGradient
              colors={['rgba(99, 102, 241, 0.1)', 'rgba(147, 51, 234, 0.1)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.infoSection}
            >
              <View style={styles.infoIconContainer}>
                <Ionicons name="gift" size={24} color="#6366F1" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>{t.pointsSystem}</Text>
                <Text style={styles.infoDesc}>{t.pointsSystemDesc}</Text>
              </View>
            </LinearGradient>
          )}
        </View>
        </ScrollView>
      </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollView: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 32, height: 32, borderRadius: 8, marginRight: 12 },
  headerTitleText: { fontSize: 18, fontWeight: '700', color: Colors.foreground },
  headerButton: { padding: 8 },
  
  heroHeader: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: Colors.border + '4D' },
  heroIcon: { width: 64, height: 64, borderRadius: 16, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  heroTitle: { fontSize: 24, fontWeight: '700', color: Colors.foreground, marginBottom: 8 },
  heroSubtitle: { fontSize: 14, color: Colors.mutedForeground, textAlign: 'center' },
  
  content: { flex: 1, padding: 16 },
  
  scannerCard: { padding: 32, borderRadius: 16, backgroundColor: Colors.card + '80', borderWidth: 1, borderColor: Colors.border + '80', alignItems: 'center', marginBottom: 16 },
  scannerPlaceholder: { width: 96, height: 96, borderRadius: 48, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  scannerIconGradient: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  scannerTitle: { fontSize: 20, fontWeight: '600', color: Colors.foreground, marginBottom: 8 },
  scannerSubtitle: { fontSize: 14, color: Colors.mutedForeground, textAlign: 'center', marginBottom: 24 },
  startButton: { borderRadius: 12, shadowColor: '#6366F1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 8 },
  startButtonInner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primary, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 },
  startButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  
  cameraContainer: { flex: 1, borderRadius: 16, overflow: 'hidden', marginBottom: 16 },
  camera: { flex: 1, minHeight: 300 },
  cameraOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scanFrame: { width: 250, height: 250, position: 'relative' },
  corner: { position: 'absolute', width: 40, height: 40, borderColor: Colors.primary, borderWidth: 4 },
  cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 12 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 12 },
  cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 12 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 12 },
  loadingOverlay: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.7)', padding: 24, borderRadius: 12, alignItems: 'center' },
  loadingText: { color: '#fff', marginTop: 12, fontSize: 14 },
  cameraButtons: { 
    flexDirection: 'row', 
    backgroundColor: Colors.card, 
    borderTopWidth: 1, 
    borderTopColor: Colors.border 
  },
  cantScanButton: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 8, 
    padding: 16, 
    backgroundColor: '#FF6B6B' + '15',
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  cantScanButtonText: { 
    color: '#FF6B6B', 
    fontSize: 14, 
    fontWeight: '600' 
  },
  cancelButton: { 
    flex: 1, 
    backgroundColor: Colors.card, 
    padding: 16, 
    alignItems: 'center' 
  },
  cancelButtonText: { color: Colors.foreground, fontSize: 16, fontWeight: '500' },
  
  resultCard: { padding: 32, borderRadius: 16, backgroundColor: Colors.card + '80', borderWidth: 1, borderColor: Colors.border + '80', alignItems: 'center' },
  resultIcon: { width: 96, height: 96, borderRadius: 48, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  successIcon: { backgroundColor: '#10B981' + '1A' },
  errorIcon: { backgroundColor: Colors.error + '1A' },
  resultTitle: { fontSize: 24, fontWeight: '700', color: Colors.foreground, marginBottom: 8 },
  resultMessage: { fontSize: 14, color: Colors.mutedForeground, textAlign: 'center', marginBottom: 16 },
  resultAmount: { fontSize: 16, color: Colors.foreground, marginBottom: 8 },
  resultPoints: { fontSize: 32, fontWeight: '700', color: Colors.primary, marginBottom: 24 },
  redirecting: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  redirectingText: { color: Colors.mutedForeground, fontSize: 14 },
  retryButton: { backgroundColor: Colors.primary, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 },
  retryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  
  stepsCard: { padding: 20, borderRadius: 16, backgroundColor: Colors.card + '80', borderWidth: 1, borderColor: Colors.border + '80', marginBottom: 16 },
  stepsHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  stepsIconContainer: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center' },
  stepsTitle: { fontSize: 16, fontWeight: '600', color: Colors.foreground },
  stepsGrid: { gap: 12 },
  stepItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12, backgroundColor: Colors.card + '80', borderRadius: 12, borderWidth: 1, borderColor: Colors.border + '4D' },
  stepIconContainer: { width: 40, height: 40, borderRadius: 10, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center' },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: 14, fontWeight: '600', color: Colors.foreground, marginBottom: 2 },
  stepDesc: { fontSize: 12, color: Colors.mutedForeground },
  
  infoCard: { flexDirection: 'row', padding: 20, borderRadius: 16, backgroundColor: Colors.primary + '1A', borderWidth: 1, borderColor: Colors.primary + '4D', gap: 16 },
  infoIconContainer: { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.primary + '1A', justifyContent: 'center', alignItems: 'center' },
  infoContent: { flex: 1 },
  infoTitle: { fontSize: 16, fontWeight: '600', color: Colors.foreground, marginBottom: 4 },
  infoDesc: { fontSize: 13, color: Colors.mutedForeground, lineHeight: 20 },

  // New styles to match web app
  heroGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(147, 51, 234, 0.5)',
    opacity: 0.5,
  },
  heroGradient2: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(99, 102, 241, 0.5)',
    opacity: 0.5,
  },
  feedbackOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detectingFeedback: {
    backgroundColor: 'rgba(99, 102, 241, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  processingFeedback: {
    backgroundColor: 'rgba(147, 51, 234, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  feedbackText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  helpSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  helpTitle: {
    color: Colors.foreground,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  helpSubtitle: {
    color: Colors.mutedForeground,
    fontSize: 12,
    marginBottom: 8,
  },
  helpText: {
    color: Colors.mutedForeground,
    fontSize: 12,
    marginBottom: 4,
  },
  unreadableTestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FF6B6B' + '20',
    borderWidth: 1,
    borderColor: '#FF6B6B' + '40',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 12,
  },
  unreadableTestButtonText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
  },

  heroContent: {
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  heroIconGradient: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  scannerSection: {
    padding: 32,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    marginBottom: 24,
  },
  stepsSection: {
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 24,
  },
  stepIconGradient: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  infoSection: {
    flexDirection: 'row',
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
    gap: 16,
  },
});
