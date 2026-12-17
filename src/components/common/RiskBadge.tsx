import React from 'react';
import { RiskLevel, Prediction } from '../../types';
import { ShieldCheck, AlertTriangle, AlertOctagon, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface RiskBadgeProps {
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, size = 'md', showIcon = true }) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-medium',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  switch (level) {
    case 'CRITICAL':
      return (
        <span
          className={`inline-flex items-center rounded-md font-mono font-semibold bg-red-950/70 border border-red-500/40 text-red-400 shadow-glow-rose ${sizeClasses[size]}`}
        >
          {showIcon && <AlertOctagon className={`${iconSizes[size]} text-red-400 animate-pulse`} />}
          CRITICAL RISK
        </span>
      );
    case 'HIGH':
      return (
        <span
          className={`inline-flex items-center rounded-md font-mono font-semibold bg-orange-950/70 border border-orange-500/40 text-orange-400 ${sizeClasses[size]}`}
        >
          {showIcon && <ShieldAlert className={`${iconSizes[size]} text-orange-400`} />}
          HIGH RISK
        </span>
      );
    case 'MEDIUM':
      return (
        <span
          className={`inline-flex items-center rounded-md font-mono font-medium bg-amber-950/60 border border-amber-500/40 text-amber-300 ${sizeClasses[size]}`}
        >
          {showIcon && <AlertTriangle className={`${iconSizes[size]} text-amber-400`} />}
          MEDIUM RISK
        </span>
      );
    case 'LOW':
      return (
        <span
          className={`inline-flex items-center rounded-md font-mono font-medium bg-blue-950/60 border border-blue-500/40 text-blue-300 ${sizeClasses[size]}`}
        >
          {showIcon && <ShieldCheck className={`${iconSizes[size]} text-blue-400`} />}
          LOW RISK
        </span>
      );
    case 'SAFE':
    default:
      return (
        <span
          className={`inline-flex items-center rounded-md font-mono font-medium bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 shadow-glow-emerald ${sizeClasses[size]}`}
        >
          {showIcon && <CheckCircle2 className={`${iconSizes[size]} text-emerald-400`} />}
          SAFE
        </span>
      );
  }
};

export const PredictionBadge: React.FC<{ prediction: Prediction; size?: 'sm' | 'md' }> = ({
  prediction,
  size = 'md',
}) => {
  const isSm = size === 'sm';
  if (prediction === 'phishing') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 font-medium ${
          isSm ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
        Phishing
      </span>
    );
  }
  if (prediction === 'suspicious') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-medium ${
          isSm ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        Suspicious
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium ${
        isSm ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
      Legitimate
    </span>
  );
};
