import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  ScanResult,
  ScanHistoryItem,
  SystemSettings,
  DashboardStats,
} from '../types';
import { apiService } from '../services/api';
import { generateInitialHistory, INITIAL_DASHBOARD_STATS } from '../services/demoData';

export type ActiveTab = 'dashboard' | 'history' | 'settings';

interface ToastNotification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
}

interface AppContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  scanHistory: ScanHistoryItem[];
  currentScanResult: ScanResult | null;
  setCurrentScanResult: (result: ScanResult | null) => void;
  isScanning: boolean;
  scanProgress: number;
  scanStatusMessage: string;
  scanError: string | null;
  setScanError: (error: string | null) => void;
  settings: SystemSettings;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  runScan: (url: string) => Promise<ScanResult | null>;
  selectScanForInspection: (scan: ScanHistoryItem) => void;
  deleteScan: (id: string) => void;
  clearHistory: () => void;
  toasts: ToastNotification[];
  addToast: (type: ToastNotification['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;
  stats: DashboardStats;
}

const DEFAULT_SETTINGS: SystemSettings = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  apiKey: '',
  demoMode: true,
  strictTldCheck: true,
  riskThreshold: 65,
  autoSaveHistory: true,
  telemetryAnonymized: true,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatusMessage, setScanStatusMessage] = useState('');
  const [scanError, setScanError] = useState<string | null>(null);
  const [currentScanResult, setCurrentScanResult] = useState<ScanResult | null>(null);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // Load Settings from LocalStorage
  const [settings, setSettings] = useState<SystemSettings>(() => {
    try {
      const saved = localStorage.getItem('phishguard_settings');
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_SETTINGS;
  });

  // Load Scan History from LocalStorage or seed with realistic demo data
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('phishguard_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return generateInitialHistory();
  });

  // Sync settings with API service
  useEffect(() => {
    apiService.updateConfig(settings.apiBaseUrl, settings.apiKey, settings.demoMode);
    try {
      localStorage.setItem('phishguard_settings', JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Sync history with LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('phishguard_history', JSON.stringify(scanHistory));
    } catch {
      // ignore
    }
  }, [scanHistory]);

  const addToast = (type: ToastNotification['type'], title: string, message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      if (updated.demoMode) {
        setScanError(null);
      }
      addToast('success', 'Configuration Updated', 'System preferences applied successfully.');
      return updated;
    });
  };

  const deleteScan = (id: string) => {
    setScanHistory(prev => prev.filter(item => item.id !== id));
    if (currentScanResult?.id === id) {
      setCurrentScanResult(null);
    }
    addToast('info', 'Record Removed', 'Scan record was removed from local telemetry.');
  };

  const clearHistory = () => {
    setScanHistory([]);
    setCurrentScanResult(null);
    localStorage.removeItem('phishguard_history');
    addToast('info', 'History Cleared', 'All scan history records have been purged.');
  };

  const selectScanForInspection = (item: ScanHistoryItem) => {
    const result: ScanResult = {
      id: item.id,
      url: item.url,
      prediction: item.prediction,
      risk_score: item.risk_score,
      confidence: item.confidence,
      risk_level: item.risk_level,
      features: item.features,
      explanation: item.explanation,
      recommendation: item.recommendation,
      timestamp: item.timestamp,
      analysis_time_ms: 120,
      is_demo: item.is_demo,
    };
    setCurrentScanResult(result);
    setActiveTab('dashboard');
  };

  // Execute scan with staged diagnostic simulation
  const runScan = async (url: string): Promise<ScanResult | null> => {
    setIsScanning(true);
    setScanError(null);
    setScanProgress(15);
    setScanStatusMessage('Checking URL structure and domain name...');

    try {
      await new Promise(r => setTimeout(r, 220));
      setScanProgress(40);
      setScanStatusMessage('Analyzing URL length, subdomains, and security signs...');

      await new Promise(r => setTimeout(r, 260));
      setScanProgress(70);
      setScanStatusMessage('Evaluating risk factors with machine learning models...');

      await new Promise(r => setTimeout(r, 220));
      setScanProgress(90);
      setScanStatusMessage('Preparing security recommendations...');

      const result = await apiService.analyzeUrl(url, settings.demoMode);

      setScanProgress(100);
      setScanStatusMessage('Scan complete.');

      // Update current result
      setCurrentScanResult(result);

      // Save to history if configured
      if (settings.autoSaveHistory) {
        const historyItem: ScanHistoryItem = {
          id: result.id,
          url: result.url,
          prediction: result.prediction,
          risk_score: result.risk_score,
          risk_level: result.risk_level,
          confidence: result.confidence,
          timestamp: result.timestamp,
          features: result.features,
          explanation: result.explanation,
          recommendation: result.recommendation,
          is_demo: result.is_demo,
        };
        setScanHistory(prev => [historyItem, ...prev]);
      }

      if (result.prediction === 'phishing') {
        addToast(
          'error',
          'Threat Identified',
          `URL classified as Phishing with Risk Score ${result.risk_score}/100 (${result.risk_level}).`
        );
      } else {
        addToast(
          'success',
          'Scan Completed',
          `URL classified as Legitimate with Risk Score ${result.risk_score}/100.`
        );
      }

      return result;
    } catch (err: any) {
      const errorMsg = err.message || 'An error occurred during URL evaluation.';
      setScanError(errorMsg);
      addToast('error', 'Scan Failed', errorMsg);
      return null;
    } finally {
      setIsScanning(false);
      setScanProgress(0);
      setScanStatusMessage('');
    }
  };

  // Compute live dynamic stats from scan history if populated
  const stats: DashboardStats = React.useMemo(() => {
    if (scanHistory.length === 0) {
      return INITIAL_DASHBOARD_STATS;
    }
    const total = scanHistory.length;
    const phishing = scanHistory.filter(s => s.prediction === 'phishing').length;
    const safe = scanHistory.filter(s => s.risk_level === 'SAFE' || s.risk_level === 'LOW').length;
    const highRisk = scanHistory.filter(s => s.risk_level === 'HIGH' || s.risk_level === 'CRITICAL').length;
    const avgScore = Math.round(scanHistory.reduce((acc, curr) => acc + curr.risk_score, 0) / total);

    return {
      totalAnalyzed: total,
      phishingDetected: phishing,
      safeUrls: safe,
      highRiskUrls: highRisk,
      detectionRate: Math.round((phishing / total) * 1000) / 10,
      safePercentage: Math.round((safe / total) * 1000) / 10,
      avgRiskScore: avgScore,
    };
  }, [scanHistory]);

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        scanHistory,
        currentScanResult,
        setCurrentScanResult,
        isScanning,
        scanProgress,
        scanStatusMessage,
        scanError,
        setScanError,
        settings,
        updateSettings,
        runScan,
        selectScanForInspection,
        deleteScan,
        clearHistory,
        toasts,
        addToast,
        removeToast,
        stats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
