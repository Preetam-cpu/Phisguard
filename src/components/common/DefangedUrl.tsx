import React, { useState } from 'react';
import { Copy, Check, Shield } from 'lucide-react';

interface DefangedUrlProps {
  url: string;
  truncate?: boolean;
  className?: string;
  defang?: boolean;
}

export function defangUrl(url: string): string {
  return url
    .replace(/^https:\/\//i, 'hxxps[://]')
    .replace(/^http:\/\//i, 'hxxp[://]')
    .replace(/\./g, '[.]');
}

export const DefangedUrl: React.FC<DefangedUrlProps> = ({
  url,
  truncate = false,
  className = '',
  defang = true,
}) => {
  const [copied, setCopied] = useState(false);

  const displayUrl = defang ? defangUrl(url) : url;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`inline-flex items-center gap-2 max-w-full font-mono text-xs select-all text-slate-300 bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800 ${className}`}
      title={url}
    >
      <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0 opacity-70" />
      <span className={`tracking-tight ${truncate ? 'truncate max-w-[280px] sm:max-w-md' : 'break-all'}`}>
        {displayUrl}
      </span>
      <button
        onClick={handleCopy}
        aria-label="Copy URL safely"
        className="shrink-0 p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-cyan-300 transition-colors"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <Copy className="w-3.5 h-3.5" />
        )}
      </button>
    </div>
  );
};
