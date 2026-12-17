export type RiskLevel = 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type Prediction = 'phishing' | 'legitimate' | 'suspicious';

export interface UrlFeatures {
  url_length: number;
  domain_length: number;
  subdomains_count: number;
  suspicious_keywords_count: number;
  suspicious_keywords_found: string[];
  is_ip_address: boolean;
  has_https: boolean;
  special_chars_count: number;
  has_url_encoding: boolean;
  tld: string;
  has_at_symbol: boolean;
  double_slash_redirect: boolean;
  hyphen_in_domain: boolean;
  domain: string;
  protocol: string;
  path: string;
  entropy?: number;
}

export interface ShapExplanationItem {
  feature: string;
  label: string;
  value: string | number | boolean;
  impact: number; // positive = pushes risk towards phishing; negative = pulls towards legitimate
  description: string;
  severity: 'benign' | 'neutral' | 'suspicious' | 'critical';
}

export interface SecurityRecommendation {
  status: 'safe' | 'caution' | 'danger';
  headline: string;
  advice: string;
  actionPoints: string[];
}

export interface ScanResult {
  id: string;
  url: string;
  prediction: Prediction;
  risk_score: number; // 0 - 100
  confidence: number; // 0.0 - 1.0
  risk_level: RiskLevel;
  features: UrlFeatures;
  explanation: ShapExplanationItem[];
  recommendation: SecurityRecommendation;
  timestamp: string;
  analysis_time_ms: number;
  is_demo: boolean;
}

export interface ScanHistoryItem {
  id: string;
  url: string;
  prediction: Prediction;
  risk_score: number;
  risk_level: RiskLevel;
  confidence: number;
  timestamp: string;
  features: UrlFeatures;
  explanation: ShapExplanationItem[];
  recommendation: SecurityRecommendation;
  is_demo: boolean;
}

export interface DashboardStats {
  totalAnalyzed: number;
  phishingDetected: number;
  safeUrls: number;
  highRiskUrls: number;
  detectionRate: number;
  safePercentage: number;
  avgRiskScore: number;
}

export interface RiskDistributionPoint {
  name: RiskLevel;
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface TrendDataPoint {
  date: string;
  phishing: number;
  legitimate: number;
  total: number;
}

export interface PhishingIndicator {
  indicator: string;
  category: string;
  occurrences: number;
  percentage: number;
  riskWeight: 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface ConfusionMatrixData {
  tp: number; // True Positive (Phishing correctly identified)
  fp: number; // False Positive (Legitimate classified as phishing)
  tn: number; // True Negative (Legitimate correctly identified)
  fn: number; // False Negative (Phishing classified as legitimate)
}

export interface ModelMetrics {
  is_connected: boolean;
  status_message: string;
  model_type: string;
  version: string;
  last_evaluated: string | null;
  accuracy: number | null;
  precision: number | null;
  recall: number | null;
  f1_score: number | null;
  roc_auc: number | null;
  confusion_matrix: ConfusionMatrixData | null;
}

export interface SystemSettings {
  apiBaseUrl: string;
  apiKey: string;
  demoMode: boolean;
  strictTldCheck: boolean;
  riskThreshold: number; // e.g., 65
  autoSaveHistory: boolean;
  telemetryAnonymized: boolean;
}
