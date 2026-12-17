import React from 'react';
import { ShapExplanationItem } from '../../types';
import { HelpCircle, Sparkles, TrendingUp, TrendingDown, Info } from 'lucide-react';

interface ShapExplanationViewProps {
  explanations: ShapExplanationItem[];
}

export const ShapExplanationView: React.FC<ShapExplanationViewProps> = ({ explanations }) => {
  if (!explanations || explanations.length === 0) {
    return (
      <div className="p-4 rounded-lg bg-slate-900/40 border border-slate-800 text-slate-400 text-xs">
        No factor breakdown available for this scan.
      </div>
    );
  }

  // Filter top contributing features
  const sortedExplanations = [...explanations].sort(
    (a, b) => Math.abs(b.impact) - Math.abs(a.impact)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Why This URL Was Flagged
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Here are the top factors that influenced this scan. Red factors increase the risk of phishing, while green factors indicate a normal, safe website.
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-500"></span>
            <span className="text-slate-300">Increases Phishing Risk (+)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span>
            <span className="text-slate-300">Indicates Safe Website (-)</span>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {sortedExplanations.map((item, idx) => {
          const isPhishingPush = item.impact > 0;
          const absImpact = Math.min(1, Math.abs(item.impact));
          const widthPercent = Math.max(8, Math.round(absImpact * 100));

          return (
            <div
              key={idx}
              className="p-3 rounded-lg bg-slate-900/50 border border-slate-800/80 hover:border-slate-700/80 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                <div className="flex items-center gap-2">
                  {isPhishingPush ? (
                    <TrendingUp className="w-4 h-4 text-red-400 shrink-0" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  <span className="text-xs font-semibold text-slate-200">
                    {item.label}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800/90 text-slate-300 border border-slate-700/60">
                    {String(item.value)}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-right">
                  <span className="text-[11px] font-mono text-slate-400">
                    Impact Score:
                  </span>
                  <span
                    className={`font-mono text-xs font-bold ${
                      isPhishingPush ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {isPhishingPush ? `+${item.impact.toFixed(2)}` : item.impact.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Dual Directional Progress Bar */}
              <div className="relative h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                {/* Center marker line */}
                <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-slate-700 z-10"></div>

                {isPhishingPush ? (
                  // Positive impact fills from center to right
                  <div
                    className="absolute top-0 bottom-0 left-1/2 bg-gradient-to-r from-red-600 to-red-400 rounded-r"
                    style={{ width: `${Math.min(50, (widthPercent / 100) * 50)}%` }}
                  />
                ) : (
                  // Negative impact fills from center to left
                  <div
                    className="absolute top-0 bottom-0 right-1/2 bg-gradient-to-l from-emerald-600 to-emerald-400 rounded-l"
                    style={{ width: `${Math.min(50, (widthPercent / 100) * 50)}%` }}
                  />
                )}
              </div>

              <div className="mt-2 text-[11px] text-slate-400 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-cyan-400/80 shrink-0 mt-0.5" />
                <span>{item.description}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
