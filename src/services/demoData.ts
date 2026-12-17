import {
  ScanHistoryItem,
  DashboardStats,
  RiskDistributionPoint,
  TrendDataPoint,
  PhishingIndicator,
  ModelMetrics
} from '../types';
import { extractUrlFeatures, evaluateDemoUrlRisk } from './featureExtractor';

export const INITIAL_DEMO_URLS = [
  'http://192.168.1.104/secure-banking/login.php?update=verify',
  'https://paypal-account-verification-notice.suspicious-service.xyz/auth',
  'https://github.com/torvalds/linux',
  'http://appleid.apple.com-verify-identity.login-security.top/webscr',
  'https://docs.python.org/3/library/urllib.parse.html',
  'http://chase-online-support-access.link/banking/signin.html',
  'https://wikipedia.org/wiki/Phishing',
  'http://netflix-billing-update-required.buzz/login?session=9238',
];

export function generateInitialHistory(): ScanHistoryItem[] {
  return INITIAL_DEMO_URLS.map((url, index) => {
    const features = extractUrlFeatures(url);
    const evaluation = evaluateDemoUrlRisk(features, url);
    const date = new Date(Date.now() - (index * 4200000 + 1800000));

    return {
      id: `scan-${1000 + index}`,
      url,
      prediction: evaluation.prediction,
      risk_score: evaluation.riskScore,
      risk_level: evaluation.riskLevel,
      confidence: evaluation.confidence,
      timestamp: date.toISOString(),
      features,
      explanation: evaluation.explanations,
      recommendation: evaluation.recommendation,
      is_demo: true,
    };
  });
}

export const INITIAL_DASHBOARD_STATS: DashboardStats = {
  totalAnalyzed: 1482,
  phishingDetected: 412,
  safeUrls: 968,
  highRiskUrls: 102,
  detectionRate: 27.8,
  safePercentage: 65.3,
  avgRiskScore: 34.6,
};

export const DEMO_RISK_DISTRIBUTION: RiskDistributionPoint[] = [
  { name: 'SAFE', label: 'Safe (< 20)', count: 968, percentage: 65.3, color: '#10B981' },
  { name: 'LOW', label: 'Low (20 - 39)', count: 184, percentage: 12.4, color: '#3B82F6' },
  { name: 'MEDIUM', label: 'Medium (40 - 59)', count: 116, percentage: 7.8, color: '#F59E0B' },
  { name: 'HIGH', label: 'High (60 - 79)', count: 112, percentage: 7.6, color: '#F97316' },
  { name: 'CRITICAL', label: 'Critical (≥ 80)', count: 102, percentage: 6.9, color: '#EF4444' },
];

export const DEMO_TREND_DATA: TrendDataPoint[] = [
  { date: 'Oct 18', phishing: 24, legitimate: 68, total: 92 },
  { date: 'Oct 19', phishing: 31, legitimate: 74, total: 105 },
  { date: 'Oct 20', phishing: 19, legitimate: 82, total: 101 },
  { date: 'Oct 21', phishing: 42, legitimate: 65, total: 107 },
  { date: 'Oct 22', phishing: 35, legitimate: 91, total: 126 },
  { date: 'Oct 23', phishing: 28, legitimate: 78, total: 106 },
  { date: 'Oct 24', phishing: 49, legitimate: 85, total: 134 },
  { date: 'Oct 25', phishing: 33, legitimate: 94, total: 127 },
  { date: 'Oct 26', phishing: 27, legitimate: 71, total: 98 },
  { date: 'Oct 27', phishing: 38, legitimate: 89, total: 127 },
  { date: 'Oct 28', phishing: 45, legitimate: 95, total: 140 },
  { date: 'Oct 29', phishing: 52, legitimate: 102, total: 154 },
  { date: 'Oct 30', phishing: 39, legitimate: 88, total: 127 },
  { date: 'Oct 31', phishing: 46, legitimate: 92, total: 138 },
];

export const DEMO_PHISHING_INDICATORS: PhishingIndicator[] = [
  { indicator: 'Suspicious Authentication Keywords', category: 'Lexical Analysis', occurrences: 348, percentage: 84.5, riskWeight: 'High' },
  { indicator: 'Multiple Subdomain Stacking (≥ 3)', category: 'DNS / Architecture', occurrences: 295, percentage: 71.6, riskWeight: 'Critical' },
  { indicator: 'Unencrypted Transmission (HTTP)', category: 'Transport Security', occurrences: 241, percentage: 58.5, riskWeight: 'Medium' },
  { indicator: 'High-Abuse Free / Cheap TLD (.xyz, .top, .buzz)', category: 'Domain Reputation', occurrences: 219, percentage: 53.2, riskWeight: 'High' },
  { indicator: 'Hyphenated Brand Mimicry (Typosquatting)', category: 'Host Analysis', occurrences: 187, percentage: 45.4, riskWeight: 'Medium' },
  { indicator: 'Raw IPv4/IPv6 Address Hostname', category: 'Host Obfuscation', occurrences: 94, percentage: 22.8, riskWeight: 'Critical' },
  { indicator: 'Deceptive User-Info Character (@)', category: 'URL Syntax Deception', occurrences: 42, percentage: 10.2, riskWeight: 'Critical' },
  { indicator: 'Excessive URL Length (> 75 chars)', category: 'Lexical Entropy', occurrences: 165, percentage: 40.0, riskWeight: 'Low' },
];

export const INITIAL_MODEL_METRICS_PLACEHOLDER: ModelMetrics = {
  is_connected: false,
  status_message: 'Evaluation metrics awaiting Python FastAPI ML service connection. Train and deploy the Random Forest / XGBoost pipeline to populate validated telemetry.',
  model_type: 'Random Forest & XGBoost Ensemble (Planned)',
  version: 'v0.9.0-dev',
  last_evaluated: null,
  accuracy: null,
  precision: null,
  recall: null,
  f1_score: null,
  roc_auc: null,
  confusion_matrix: null,
};

// Preset sample test URLs for the interactive URL Scanner
export const SAMPLE_SCAN_URLS = [
  {
    label: 'PayPal Login Impersonator',
    url: 'http://paypal-account-security.verify-user-portal.top/login.php',
    tag: 'Phishing',
  },
  {
    label: 'Raw IP Banking Portal',
    url: 'http://194.26.29.112/chase-online-access/verification',
    tag: 'Phishing',
  },
  {
    label: 'GitHub Repository',
    url: 'https://github.com/torvalds/linux',
    tag: 'Safe',
  },
];
