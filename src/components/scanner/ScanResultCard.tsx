import React, { useState } from 'react';
import { ScanResult } from '../../types';
import { RiskBadge, PredictionBadge } from '../common/RiskBadge';
import { DefangedUrl } from '../common/DefangedUrl';
import { SecurityAnalysisGrid } from './SecurityAnalysisGrid';
import { ShapExplanationView } from './ShapExplanationView';
import { SecurityRecommendationCard } from './SecurityRecommendationCard';
import {
  Clock,
  Copy,
  Check,
  RefreshCw,
  FileCode,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface ScanResultCardProps {
  result: ScanResult;
  onReset: () => void;
  onRescan: (url: string) => void;
}

export const ScanResultCard: React.FC<ScanResultCardProps> = ({
  result,
  onReset,
  onRescan,
}) => {
  const [copiedReport, setCopiedReport] = useState(false);
  const [showJsonDump, setShowJsonDump] = useState(false);

  const isPhishing = result.prediction === 'phishing';
  const isSuspicious = result.prediction === 'suspicious';

  const handleCopyReport = () => {
    const report = {
      phishguard_threat_report: {
        timestamp: result.timestamp,
        url: result.url,
        classification: result.prediction,
        risk_score: result.risk_score,
        risk_level: result.risk_level,
        confidence: `${(result.confidence * 100).toFixed(1)}%`,
        features: result.features,
        explanations: result.explanation,
        recommendation: result.recommendation,
        engine: result.is_demo ? 'PhishGuard Heuristic Demo Engine' : 'PhishGuard ML Production Pipeline',
      },
    };

    navigator.clipboard.writeText(JSON.stringify(report, null, 2));
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return { stroke: '#EF4444', text: 'text-red-400', glow: 'shadow-glow-rose' };
    if (score >= 60) return { stroke: '#F97316', text: 'text-orange-400', glow: '' };
    if (score >= 40) return { stroke: '#F59E0B', text: 'text-amber-400', glow: '' };
    if (score >= 20) return { stroke: '#3B82F6', text: 'text-blue-400', glow: '' };
    return { stroke: '#10B981', text: 'text-emerald-400', glow: 'shadow-glow-emerald' };
  };

  const scoreTheme = getScoreColor(result.risk_score);

  // SVG Radial Gauge Calculations
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (result.risk_score / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Top Banner & Metadata */}
      <div className="p-4 sm:p-6 rounded-2xl bg-[#0B1120] border border-slate-800/80 shadow-xl space-y-6">
        {/* Header row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Scan Result
              </span>
              {result.is_demo && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                  Demo Mode Result
                </span>
              )}
              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {result.analysis_time_ms}ms scan time
              </span>
            </div>

            {/* Defanged URL */}
            <DefangedUrl url={result.url} className="text-xs sm:text-sm" />
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyReport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 text-xs font-mono border border-slate-700/60 transition-colors"
            >
              {copiedReport ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Report</span>
                </>
              )}
            </button>

            <button
              onClick={() => onRescan(result.url)}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60 transition-colors"
              title="Re-scan this URL"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={onReset}
              className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 text-xs font-medium border border-cyan-500/30 transition-colors"
            >
              New Scan
            </button>
          </div>
        </div>

        {/* Primary Classification Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Radial Score Gauge */}
          <div className="md:col-span-4 flex items-center justify-center p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
            <div className="relative flex items-center justify-center">
              <svg viewBox="0 0 128 128" className="w-32 h-32 transform -rotate-90">
                {/* Background Track */}
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  stroke="#1E293B"
                  strokeWidth="7"
                  fill="transparent"
                />
                {/* Score Arc */}
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  stroke={scoreTheme.stroke}
                  strokeWidth="7"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>

              {/* Center Text - Centered Horizontally & Vertically with ample margin for 0-100 */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none select-none">
                <span
                  className={`font-mono font-bold tracking-tight leading-none ${
                    result.risk_score >= 100 ? 'text-2xl' : 'text-[28px]'
                  } ${scoreTheme.text}`}
                >
                  {result.risk_score}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1.5 leading-none">
                  Risk Score
                </span>
              </div>
            </div>
          </div>

          {/* Classification & Confidence Description */}
          <div className="md:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <PredictionBadge prediction={result.prediction} />
              <RiskBadge level={result.risk_level} size="md" />
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {isPhishing ? (
                  <span className="text-red-400">Phishing Detected</span>
                ) : isSuspicious ? (
                  <span className="text-amber-300">Suspicious Signs Found</span>
                ) : (
                  <span className="text-emerald-400">Website Appears Safe</span>
                )}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                {isPhishing
                  ? 'This URL contains high-risk patterns often used by phishing websites to steal passwords and personal information.'
                  : isSuspicious
                  ? 'This URL has several unusual patterns that differ from normal, trusted websites.'
                  : 'The URL structure and domain match the patterns of safe, verified websites.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-2.5 rounded-lg bg-slate-900/40 border border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  Confidence
                </span>
                <span className="text-sm font-mono font-semibold text-cyan-300">
                  {(result.confidence * 100).toFixed(1)}%
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/40 border border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  Domain Name
                </span>
                <span className="text-sm font-mono font-semibold text-slate-200 truncate block" title={result.features.domain}>
                  {result.features.domain || 'N/A'}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/40 border border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  Scan Time
                </span>
                <span className="text-xs font-mono text-slate-300">
                  {new Date(result.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Recommendation Banner */}
      <SecurityRecommendationCard recommendation={result.recommendation} />

      {/* Feature Breakdown Grid */}
      <div className="p-5 rounded-2xl bg-[#0A0F1D]/80 border border-slate-800/80">
        <SecurityAnalysisGrid features={result.features} />
      </div>

      {/* SHAP Explainable AI Section */}
      <div className="p-5 rounded-2xl bg-[#0A0F1D]/80 border border-slate-800/80">
        <ShapExplanationView explanations={result.explanation} />
      </div>

      {/* Raw JSON Telemetry Expandable Toggle */}
      <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-900">
        <button
          onClick={() => setShowJsonDump(!showJsonDump)}
          className="w-full flex items-center justify-between text-xs font-mono text-slate-400 hover:text-slate-200"
        >
          <span className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-cyan-400" />
            View Raw API Response (JSON)
          </span>
          {showJsonDump ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showJsonDump && (
          <pre className="mt-3 p-3 rounded-lg bg-black/60 border border-slate-800 text-[11px] font-mono text-cyan-300/90 overflow-x-auto max-h-60">
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
};
