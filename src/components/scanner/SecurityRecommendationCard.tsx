import React from 'react';
import { SecurityRecommendation } from '../../types';
import { ShieldAlert, ShieldCheck, AlertTriangle, ArrowRight, CheckCircle } from 'lucide-react';

interface SecurityRecommendationCardProps {
  recommendation: SecurityRecommendation;
}

export const SecurityRecommendationCard: React.FC<SecurityRecommendationCardProps> = ({
  recommendation,
}) => {
  const isDanger = recommendation.status === 'danger';
  const isCaution = recommendation.status === 'caution';

  const containerStyles = isDanger
    ? 'bg-red-950/30 border-red-500/40'
    : isCaution
    ? 'bg-amber-950/30 border-amber-500/40'
    : 'bg-emerald-950/30 border-emerald-500/40';

  const iconStyles = isDanger
    ? 'text-red-400 bg-red-500/20 border-red-500/30'
    : isCaution
    ? 'text-amber-400 bg-amber-500/20 border-amber-500/30'
    : 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30';

  const Icon = isDanger ? ShieldAlert : isCaution ? AlertTriangle : ShieldCheck;

  return (
    <div className={`p-4 sm:p-5 rounded-xl border ${containerStyles} backdrop-blur-md`}>
      <div className="flex items-start gap-3.5 mb-3">
        <div className={`p-2.5 rounded-lg border ${iconStyles} shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Recommended Security Actions
          </span>
          <h4 className="text-sm sm:text-base font-semibold text-slate-100">
            {recommendation.headline}
          </h4>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pl-1 sm:pl-12">
        {recommendation.advice}
      </p>

      {recommendation.actionPoints && recommendation.actionPoints.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-800/80 pl-1 sm:pl-12 space-y-2">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
            What You Should Do:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {recommendation.actionPoints.map((point, index) => (
              <div
                key={index}
                className="flex items-start gap-2 text-xs text-slate-300 bg-slate-900/60 p-2 rounded border border-slate-800/60"
              >
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
