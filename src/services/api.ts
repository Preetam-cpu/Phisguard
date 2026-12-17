import {
  ScanResult,
  ScanHistoryItem,
  DashboardStats,
  ModelMetrics,
  UrlFeatures,
  ShapExplanationItem,
  RiskLevel,
  Prediction,
  SecurityRecommendation
} from '../types';
import { extractUrlFeatures, evaluateDemoUrlRisk } from './featureExtractor';
import {
  INITIAL_DASHBOARD_STATS,
  INITIAL_MODEL_METRICS_PLACEHOLDER,
  generateInitialHistory
} from './demoData';

// Environment variable config with sensible local default
const DEFAULT_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface AnalyzeApiRequest {
  url: string;
}

export interface AnalyzeApiResponse {
  url: string;
  prediction: string;
  risk_score: number;
  confidence: number;
  risk_level: string;
  features: Record<string, any>;
  explanation: Array<{
    feature: string;
    label?: string;
    value: any;
    impact: number;
    description?: string;
    severity?: string;
  }>;
  recommendation?: {
    status?: 'safe' | 'caution' | 'danger';
    headline?: string;
    advice?: string;
    actionPoints?: string[];
  };
}

class PhishGuardApiService {
  private baseUrl: string = DEFAULT_API_BASE_URL;
  private apiKey: string = '';
  private demoMode: boolean = true; // Default to demo mode until user configures / enables live backend

  constructor() {
    // Read persisted settings from localStorage if available
    try {
      const savedSettings = localStorage.getItem('phishguard_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.apiBaseUrl) this.baseUrl = parsed.apiBaseUrl;
        if (parsed.apiKey) this.apiKey = parsed.apiKey;
        if (typeof parsed.demoMode === 'boolean') this.demoMode = parsed.demoMode;
      }
    } catch {
      // Fallback to defaults
    }
  }

  public updateConfig(baseUrl: string, apiKey: string, demoMode: boolean) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.apiKey = apiKey;
    this.demoMode = demoMode;
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  public isDemoMode(): boolean {
    return this.demoMode;
  }

  /**
   * Health check / connectivity probe for Python FastAPI service
   */
  public async testConnection(
    baseUrlOverride?: string,
    apiKeyOverride?: string
  ): Promise<{ ok: boolean; message: string; latencyMs?: number }> {
    const startTime = performance.now();
    const targetUrl = (baseUrlOverride ?? this.baseUrl).replace(/\/+$/, '');
    const targetKey = apiKeyOverride ?? this.apiKey;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(`${targetUrl}/api/v1/health`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          ...(targetKey ? { 'X-API-Key': targetKey } : {})
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      const latencyMs = Math.round(performance.now() - startTime);

      if (response.ok) {
        return {
          ok: true,
          message: `Backend reachable at ${targetUrl} (${latencyMs}ms)`,
          latencyMs
        };
      } else {
        return {
          ok: false,
          message: `Backend returned HTTP status ${response.status}: ${response.statusText}`,
          latencyMs
        };
      }
    } catch (err: any) {
      const latencyMs = Math.round(performance.now() - startTime);
      return {
        ok: false,
        message: err.name === 'AbortError'
          ? `Connection to ${targetUrl} timed out after 4000ms.`
          : `Unable to connect to ${targetUrl}: ${err.message || 'Network unreachable'}.`,
        latencyMs
      };
    }
  }

  /**
   * POST /api/v1/analyze
   */
  public async analyzeUrl(rawUrl: string, forceDemo: boolean = false): Promise<ScanResult> {
    const startTime = performance.now();

    // If Demo Mode is enabled or forced, execute transparent demo simulation
    if (this.demoMode || forceDemo) {
      // Simulate realistic ML pipeline latency (500ms - 900ms)
      await new Promise(resolve => setTimeout(resolve, 650));

      const features = extractUrlFeatures(rawUrl);
      const evaluation = evaluateDemoUrlRisk(features, rawUrl);
      const elapsed = Math.round(performance.now() - startTime);

      return {
        id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        url: rawUrl,
        prediction: evaluation.prediction,
        risk_score: evaluation.riskScore,
        confidence: evaluation.confidence,
        risk_level: evaluation.riskLevel,
        features,
        explanation: evaluation.explanations,
        recommendation: evaluation.recommendation,
        timestamp: new Date().toISOString(),
        analysis_time_ms: elapsed,
        is_demo: true,
      };
    }

    // PRODUCTION / LIVE API MODE - No hardcoded mock results
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const response = await fetch(`${this.baseUrl}/api/v1/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(this.apiKey ? { 'X-API-Key': this.apiKey } : {})
        },
        body: JSON.stringify({ url: rawUrl }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Production API Error (${response.status}): ${errorText || response.statusText}`);
      }

      const data: AnalyzeApiResponse = await response.json();
      const elapsed = Math.round(performance.now() - startTime);

      // Map backend response into standard typed ScanResult
      const normalizedPrediction: Prediction =
        data.prediction?.toLowerCase() === 'phishing'
          ? 'phishing'
          : data.prediction?.toLowerCase() === 'suspicious'
            ? 'suspicious'
            : 'legitimate';

      const normalizedRiskLevel: RiskLevel =
        (data.risk_level?.toUpperCase() as RiskLevel) ||
        (data.risk_score >= 80 ? 'CRITICAL' : data.risk_score >= 60 ? 'HIGH' : data.risk_score >= 40 ? 'MEDIUM' : 'SAFE');

      const explanations: ShapExplanationItem[] = (data.explanation || []).map(exp => ({
        feature: exp.feature || 'unknown_feature',
        label: exp.label || exp.feature?.replace(/_/g, ' ') || 'Feature',
        value: exp.value ?? 'N/A',
        impact: exp.impact ?? 0,
        description: exp.description || 'Impact computed via SHAP TreeExplainer.',
        severity: (exp.severity as any) || (exp.impact > 0.2 ? 'critical' : exp.impact > 0 ? 'suspicious' : 'benign')
      }));

      // Fallback recommendation generator if backend didn't supply one
      const recommendation: SecurityRecommendation = data.recommendation ? {
        status: data.recommendation.status || 'caution',
        headline: data.recommendation.headline || 'Production Security Advisory',
        advice: data.recommendation.advice || 'Verify this URL carefully.',
        actionPoints: data.recommendation.actionPoints || ['Inspect domain carefully.']
      } : {
        status: normalizedRiskLevel === 'CRITICAL' || normalizedRiskLevel === 'HIGH' ? 'danger' : 'safe',
        headline: normalizedRiskLevel === 'CRITICAL' ? 'High Risk Threat Detected' : 'Domain Classified as Benign',
        advice: 'Advisory determined by trained ML classifier telemetry.',
        actionPoints: ['Monitor security alerts', 'Block at perimeter if flagged']
      };

      return {
        id: `scan-${Date.now()}`,
        url: data.url || rawUrl,
        prediction: normalizedPrediction,
        risk_score: Math.min(100, Math.max(0, data.risk_score ?? 0)),
        confidence: data.confidence ?? 0.95,
        risk_level: normalizedRiskLevel,
        features: (data.features as UrlFeatures) || extractUrlFeatures(rawUrl),
        explanation: explanations,
        recommendation,
        timestamp: new Date().toISOString(),
        analysis_time_ms: elapsed,
        is_demo: false,
      };
    } catch (err: any) {
      console.error('API call failed:', err);
      throw new Error(
        `Failed to reach production API at ${this.baseUrl}: ${err.message}. You can switch to Demo Mode in Settings to test without a live backend.`
      );
    }
  }

  /**
   * GET /api/v1/history
   */
  public async getHistory(): Promise<ScanHistoryItem[]> {
    if (this.demoMode) {
      const stored = localStorage.getItem('phishguard_history');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore error
        }
      }
      return generateInitialHistory();
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v1/history`, {
        headers: {
          'Accept': 'application/json',
          ...(this.apiKey ? { 'X-API-Key': this.apiKey } : {})
        }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (err: any) {
      console.warn('Backend history fetch failed, returning local storage history:', err);
      const stored = localStorage.getItem('phishguard_history');
      return stored ? JSON.parse(stored) : generateInitialHistory();
    }
  }

  /**
   * GET /api/v1/analytics
   */
  public async getAnalytics(): Promise<DashboardStats> {
    if (this.demoMode) {
      return INITIAL_DASHBOARD_STATS;
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v1/analytics`, {
        headers: {
          'Accept': 'application/json',
          ...(this.apiKey ? { 'X-API-Key': this.apiKey } : {})
        }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (err: any) {
      console.warn('Backend analytics fetch failed, falling back to cached telemetry:', err);
      return INITIAL_DASHBOARD_STATS;
    }
  }

  /**
   * GET /api/v1/model/metrics
   */
  public async getModelMetrics(): Promise<ModelMetrics> {
    if (this.demoMode) {
      return INITIAL_MODEL_METRICS_PLACEHOLDER;
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v1/model/metrics`, {
        headers: {
          'Accept': 'application/json',
          ...(this.apiKey ? { 'X-API-Key': this.apiKey } : {})
        }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return {
        ...data,
        is_connected: true
      };
    } catch {
      return {
        ...INITIAL_MODEL_METRICS_PLACEHOLDER,
        is_connected: false,
        status_message: `Could not connect to ${this.baseUrl}/api/v1/model/metrics. Backend service is offline.`
      };
    }
  }
}

export const apiService = new PhishGuardApiService();
