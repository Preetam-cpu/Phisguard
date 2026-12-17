import React from 'react';
import { UrlFeatures } from '../../types';
import {
  Globe,
  Lock,
  Unlock,
  Server,
  Hash,
  AlertTriangle,
  Code,
  Layers,
  CheckCircle2,
  XCircle,
  FileText
} from 'lucide-react';

interface SecurityAnalysisGridProps {
  features: UrlFeatures;
}

export const SecurityAnalysisGrid: React.FC<SecurityAnalysisGridProps> = ({ features }) => {
  const analysisCards = [
    {
      label: 'URL Length',
      value: `${features.url_length} chars`,
      status: features.url_length > 75 ? 'danger' : features.url_length > 50 ? 'warning' : 'safe',
      detail: features.url_length > 75 ? 'Very long URL (often used to hide real links)' : 'Normal URL length',
      icon: FileText,
    },
    {
      label: 'Domain Length',
      value: `${features.domain_length} chars`,
      status: features.domain_length > 28 ? 'warning' : 'safe',
      detail: `${features.domain || 'N/A'}`,
      icon: Globe,
    },
    {
      label: 'Subdomains',
      value: `${features.subdomains_count} subdomains`,
      status: features.subdomains_count >= 3 ? 'danger' : features.subdomains_count >= 2 ? 'warning' : 'safe',
      detail: features.subdomains_count >= 3 ? 'Multiple subdomains often hide fake domains' : 'Normal subdomain structure',
      icon: Layers,
    },
    {
      label: 'Suspicious Keywords',
      value: `${features.suspicious_keywords_count} detected`,
      status: features.suspicious_keywords_count > 1 ? 'danger' : features.suspicious_keywords_count === 1 ? 'warning' : 'safe',
      detail: features.suspicious_keywords_found.length > 0
        ? `Found: [${features.suspicious_keywords_found.join(', ')}]`
        : 'No suspicious login keywords',
      icon: AlertTriangle,
    },
    {
      label: 'IP Address as Host',
      value: features.is_ip_address ? 'Detected (IP Used)' : 'Clean (Named Domain)',
      status: features.is_ip_address ? 'danger' : 'safe',
      detail: features.is_ip_address ? 'Using a raw IP address avoids standard domain checks' : 'Uses a normal registered domain name',
      icon: Server,
    },
    {
      label: 'HTTPS Connection',
      value: features.has_https ? 'HTTPS Enabled' : 'HTTP (Insecure)',
      status: features.has_https ? 'safe' : 'danger',
      detail: features.has_https ? 'Connection is encrypted with HTTPS' : 'Unencrypted HTTP (information is not secure)',
      icon: features.has_https ? Lock : Unlock,
    },
    {
      label: 'Special Characters',
      value: `${features.special_chars_count} symbols`,
      status: features.special_chars_count > 6 ? 'warning' : 'safe',
      detail: 'Scanned @, -, _, =, ?, %, &, +, ~',
      icon: Hash,
    },
    {
      label: 'Encoded Characters',
      value: features.has_url_encoding ? 'Contains Encoded Text' : 'Standard ASCII',
      status: features.has_url_encoding ? 'warning' : 'safe',
      detail: features.has_url_encoding ? 'Contains encoded characters (%xx)' : 'Clean characters with no special encoding',
      icon: Code,
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'danger':
        return {
          bg: 'bg-red-500/10 border-red-500/30 text-red-400',
          badge: 'bg-red-950/80 text-red-400 border border-red-500/40',
          iconColor: 'text-red-400',
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
          badge: 'bg-amber-950/80 text-amber-300 border border-amber-500/40',
          iconColor: 'text-amber-400',
        };
      case 'safe':
      default:
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
          badge: 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40',
          iconColor: 'text-emerald-400',
        };
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <Server className="w-4 h-4 text-cyan-400" />
          URL Feature Breakdown
        </h4>
        <span className="text-[11px] font-mono text-slate-400">
          8 Key Security Checks
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {analysisCards.map((item, idx) => {
          const colors = getStatusColor(item.status);
          const Icon = item.icon;

          return (
            <div
              key={idx}
              className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 transition-all flex flex-col justify-between"
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs text-slate-400 font-medium">{item.label}</span>
                <div className={`p-1.5 rounded-md ${colors.bg}`}>
                  <Icon className={`w-3.5 h-3.5 ${colors.iconColor}`} />
                </div>
              </div>

              <div className="my-1">
                <span className="font-mono text-sm font-semibold text-slate-100">
                  {item.value}
                </span>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-800/50 flex items-center gap-1.5 text-[11px] text-slate-400">
                {item.status === 'safe' ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                ) : item.status === 'danger' ? (
                  <XCircle className="w-3 h-3 text-red-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                )}
                <span className="truncate" title={item.detail}>
                  {item.detail}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
