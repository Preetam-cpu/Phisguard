import React from 'react';
import { useApp } from '../../context/AppContext';
import { Menu, Shield } from 'lucide-react';

interface TopNavProps {
  setIsMobileOpen: (open: boolean) => void;
}

export const TopNav: React.FC<TopNavProps> = ({ setIsMobileOpen }) => {
  const { activeTab } = useApp();

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard';
      case 'history':
        return 'Scan History';
      case 'settings':
        return 'Settings';
      default:
        return 'Dashboard';
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#070A13]/90 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between">
      {/* Left: Mobile Menu Toggle, PhishGuard AI Branding & Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="lg:hidden p-2 -ml-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/60"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <div className="flex items-center justify-center w-7 h-7 rounded-md bg-cyan-500/10 border border-cyan-500/30">
              <Shield className="w-4 h-4 text-cyan-400" />
            </div>
            <span className="font-bold tracking-tight text-white text-sm">
              Phish<span className="text-cyan-400">Guard</span>{' '}
              <span className="text-cyan-400 font-mono text-xs">AI</span>
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 text-xs font-mono text-slate-400 shrink-0">
            <span>PhishGuard AI</span>
            <span className="text-slate-600">/</span>
          </div>

          <span className="text-slate-600 lg:hidden">/</span>

          <h1 className="text-sm sm:text-base font-semibold text-slate-100 tracking-tight truncate">
            {getTabTitle()}
          </h1>
        </div>
      </div>

      {/* Right: System Status Indicator */}
      <div className="flex items-center shrink-0">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-slate-300 font-mono text-xs">System Online</span>
        </div>
      </div>
    </header>
  );
};
