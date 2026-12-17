import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ScanResultCard } from './ScanResultCard';
import { SAMPLE_SCAN_URLS } from '../../services/demoData';
import { Search, AlertCircle, Shield } from 'lucide-react';

export const UrlScanner: React.FC = () => {
  const {
    currentScanResult,
    setCurrentScanResult,
    runScan,
    isScanning,
    scanProgress,
    scanStatusMessage,
    scanError,
    setScanError,
    settings,
    updateSettings,
    setActiveTab,
  } = useApp();

  const [inputUrl, setInputUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const validateInput = (urlStr: string): boolean => {
    const trimmed = urlStr.trim();
    if (!trimmed) {
      setValidationError('Please enter a URL to scan.');
      return false;
    }

    const pattern = /^(https?:\/\/)?([a-zA-Z0-9-._]+|\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?(\/.*)?$/;
    if (!pattern.test(trimmed)) {
      setValidationError('Please enter a valid web address or IP host.');
      return false;
    }

    setValidationError(null);
    return true;
  };

  const handleScan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validateInput(inputUrl)) return;

    let target = inputUrl.trim();
    if (!/^https?:\/\//i.test(target)) {
      target = 'http://' + target;
    }

    await runScan(target);
  };

  const handleSelectSample = (sampleUrl: string) => {
    setInputUrl(sampleUrl);
    setValidationError(null);
  };

  const handleReset = () => {
    setInputUrl('');
    setValidationError(null);
    setScanError(null);
    setCurrentScanResult(null);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Main URL Scanner Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#0B1120] border border-slate-800/80 shadow-xl space-y-6">
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Check Any URL for Phishing Threats
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Enter a web address to analyze phishing risks and security details without visiting the site.
          </p>
        </div>

        {/* URL Input Form */}
        <form onSubmit={handleScan} className="space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-slate-400" />
              </div>
              <input
                type="text"
                value={inputUrl}
                onChange={e => {
                  setInputUrl(e.target.value);
                  if (validationError) setValidationError(null);
                  if (scanError) setScanError(null);
                }}
                disabled={isScanning}
                placeholder="https://example.com or http://192.168.1.1/login"
                className={`w-full pl-11 pr-4 py-3.5 bg-slate-950/80 border text-sm sm:text-base font-mono text-slate-100 placeholder-slate-500 rounded-xl focus:outline-none focus:ring-2 transition-all ${
                  validationError
                    ? 'border-red-500/70 focus:ring-red-500/30'
                    : 'border-slate-800 focus:border-cyan-500/60 focus:ring-cyan-500/20'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={isScanning || !inputUrl.trim()}
              className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-colors shrink-0 ${
                isScanning || !inputUrl.trim()
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/40'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-500/40'
              }`}
            >
              {isScanning ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Scanning...</span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  <span>Scan URL</span>
                </>
              )}
            </button>
          </div>

          {validationError && (
            <div className="flex items-center gap-2 text-xs text-red-400 bg-red-950/40 px-3.5 py-2 rounded-lg border border-red-500/30">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {scanError && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-300 bg-red-950/40 px-4 py-3 rounded-lg border border-red-500/30">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{scanError}</span>
              </div>
              {!settings.demoMode && (
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ demoMode: true });
                    setScanError(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-medium shrink-0 transition-colors"
                >
                  Switch to Demo Mode
                </button>
              )}
            </div>
          )}
        </form>

        {/* Example URLs */}
        <div className="space-y-2">
          <span className="text-xs font-mono text-slate-400 block">
            Example URLs:
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_SCAN_URLS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSample(sample.url)}
                disabled={isScanning}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    sample.tag === 'Phishing' ? 'bg-red-400' : 'bg-emerald-400'
                  }`}
                />
                <span>{sample.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Scanning Progress Bar */}
        {isScanning && (
          <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-cyan-300">{scanStatusMessage}</span>
              <span className="text-slate-400">{scanProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-cyan-500 transition-all duration-300 ease-out"
                style={{ width: `${scanProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Simple System Connection Status */}
        <div className="pt-4 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                settings.demoMode ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
            />
            <span className="font-mono">
              {settings.demoMode
                ? 'Demo Mode active (simulated analysis)'
                : `Connected to backend: ${settings.apiBaseUrl}`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            Configure
          </button>
        </div>
      </div>

      {/* Render Scan Results if Available */}
      {currentScanResult && (
        <ScanResultCard
          result={currentScanResult}
          onReset={handleReset}
          onRescan={targetUrl => runScan(targetUrl)}
        />
      )}
    </div>
  );
};
