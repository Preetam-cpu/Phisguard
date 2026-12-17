import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { apiService } from '../../services/api';
import {
  Settings,
  Server,
  Shield,
  Sliders,
  Trash2,
  Check,
  RefreshCw,
  AlertTriangle,
  Save,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, clearHistory, scanHistory, addToast } = useApp();

  const [apiBaseUrl, setApiBaseUrl] = useState(settings.apiBaseUrl);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [demoMode, setDemoMode] = useState(settings.demoMode);
  const [strictTldCheck, setStrictTldCheck] = useState(settings.strictTldCheck);
  const [riskThreshold, setRiskThreshold] = useState(settings.riskThreshold);
  const [autoSaveHistory, setAutoSaveHistory] = useState(settings.autoSaveHistory);
  const [telemetryAnonymized] = useState(settings.telemetryAnonymized);

  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string; latencyMs?: number } | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      apiBaseUrl,
      apiKey,
      demoMode,
      strictTldCheck,
      riskThreshold,
      autoSaveHistory,
      telemetryAnonymized,
    });
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    const result = await apiService.testConnection(apiBaseUrl, apiKey);
    setTestResult(result);
    setIsTesting(false);

    if (result.ok) {
      addToast('success', 'Backend Reachable', result.message);
    } else {
      addToast('warning', 'Connection Failed', result.message);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Deck */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#0B1120] border border-slate-800/80 shadow-lg space-y-2">
        <div className="flex items-center gap-2 mb-1">
          <span className="p-1 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Settings className="w-4 h-4" />
          </span>
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
            Settings & Configuration
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          System Settings
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
          Connect your Python FastAPI backend, switch between demo and live mode, and adjust scanner sensitivity.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Backend API Integration Section */}
        <div className="p-6 rounded-2xl bg-[#0B1120] border border-slate-800/80 shadow-lg space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight flex items-center gap-2">
                <Server className="w-4 h-4 text-cyan-400" />
                Python FastAPI Backend Connection
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Backend server that handles URL analysis: <code className="text-cyan-300 font-mono">POST /api/v1/analyze</code>
              </p>
            </div>

            <button
              type="button"
              onClick={handleTestConnection}
              disabled={isTesting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-mono transition-colors shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
            </button>
          </div>

          {/* Connection Test Result Feedback */}
          {testResult && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-mono flex items-start gap-2.5 ${
                testResult.ok
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
              }`}
            >
              {testResult.ok ? (
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">{testResult.ok ? 'Connection Successful' : 'Backend Unreachable'}</p>
                <p className="text-slate-400 font-sans mt-0.5">{testResult.message}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase text-slate-300 block">
                API Base URL
              </label>
              <input
                type="text"
                value={apiBaseUrl}
                onChange={e => setApiBaseUrl(e.target.value)}
                placeholder="http://localhost:8000"
                className="w-full px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500/60"
              />
              <span className="text-[11px] text-slate-500">
                Default: <code>http://localhost:8000</code> or <code>VITE_API_BASE_URL</code>
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase text-slate-300 block">
                API Key / Auth Header (Optional)
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="phishguard_live_secret_..."
                className="w-full px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500/60"
              />
              <span className="text-[11px] text-slate-500">
                Delivered via <code>X-API-Key</code> request header.
              </span>
            </div>
          </div>

          {/* Mode Switch Card */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-slate-200 block">
                Demo Simulation Mode
              </span>
              <p className="text-xs text-slate-400">
                When enabled, the frontend runs high-fidelity client-side heuristic feature extraction and simulated SHAP outputs without calling external backends.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !demoMode;
                setDemoMode(next);
                updateSettings({ demoMode: next });
              }}
              className="p-1 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              {demoMode ? (
                <ToggleRight className="w-8 h-8 text-amber-400" />
              ) : (
                <ToggleLeft className="w-8 h-8 text-slate-600" />
              )}
            </button>
          </div>
        </div>

        {/* Scanner Sensitivity & Calibration */}
        <div className="p-6 rounded-2xl bg-[#0B1120] border border-slate-800/80 shadow-lg space-y-4">
          <div className="pb-3 border-b border-slate-800/80">
            <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Scanner Heuristics & Sensitivity
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Calibrate threshold boundaries for classifying suspicious vs. confirmed phishing URLs.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Phishing Classification Cutoff Threshold:</span>
              <span className="text-cyan-400 font-bold">{riskThreshold}/100</span>
            </div>

            <input
              type="range"
              min="30"
              max="90"
              value={riskThreshold}
              onChange={e => setRiskThreshold(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />

            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>More Aggressive (30)</span>
              <span>Balanced Default (65)</span>
              <span>High Confidence Only (90)</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-slate-200 block">
                Strict Top-Level Domain (TLD) Penalty
              </span>
              <p className="text-[11px] text-slate-400">
                Automatically flag heavily abused registries (.top, .xyz, .buzz, .click, .tk) with higher risk weights.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStrictTldCheck(!strictTldCheck)}
              className="p-1 text-cyan-400"
            >
              {strictTldCheck ? (
                <ToggleRight className="w-7 h-7 text-cyan-400" />
              ) : (
                <ToggleLeft className="w-7 h-7 text-slate-600" />
              )}
            </button>
          </div>
        </div>

        {/* Security & Data Hygiene */}
        <div className="p-6 rounded-2xl bg-[#0B1120] border border-slate-800/80 shadow-lg space-y-4">
          <div className="pb-3 border-b border-slate-800/80">
            <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              Scan History & Safety
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              URLs are analyzed safely without opening or executing external links.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-200 block">
                  Save Scan History Locally
                </span>
                <p className="text-[11px] text-slate-400">
                  Stores scanned URLs and reports in your browser for review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAutoSaveHistory(!autoSaveHistory)}
                className="p-1 text-cyan-400"
              >
                {autoSaveHistory ? (
                  <ToggleRight className="w-7 h-7 text-cyan-400" />
                ) : (
                  <ToggleLeft className="w-7 h-7 text-slate-600" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/50">
              <div>
                <span className="text-xs font-semibold text-slate-200 block">
                  Defanged URL Rendering (Mandatory Safety Rule)
                </span>
                <p className="text-[11px] text-slate-400">
                  Always neutralizes hyperlinks to <code>hxxp[://]</code> to prevent accidental clicks. (Active)
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Enforced
              </span>
            </div>
          </div>

          {/* Purge Button */}
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Current local telemetry store holds <span className="font-mono text-cyan-300 font-bold">{scanHistory.length}</span> scan records.
            </div>

            <button
              type="button"
              onClick={clearHistory}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/40 text-red-400 border border-red-500/30 text-xs font-mono transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Purge All History</span>
            </button>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs sm:text-sm shadow-lg shadow-cyan-600/20 transition-all border border-cyan-400/30"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
