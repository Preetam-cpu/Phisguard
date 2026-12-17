import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopNav } from './components/layout/TopNav';
import { UrlScanner } from './components/scanner/UrlScanner';
import { ScanHistoryView } from './components/history/ScanHistoryView';
import { SettingsView } from './components/settings/SettingsView';
import { ToastContainer } from './components/common/ToastContainer';
import { Shield } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { activeTab, settings } = useApp();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <UrlScanner />;
      case 'history':
        return <ScanHistoryView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <UrlScanner />;
    }
  };

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Sidebar Navigation */}
      <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top Header Bar */}
        <TopNav setIsMobileOpen={setIsMobileOpen} />

        {/* Viewport Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {renderActiveView()}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/60 bg-[#070A13]/60 px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
          <span className="flex items-center gap-1.5 text-slate-400">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            PhishGuard AI
          </span>
          <span>
            {settings.demoMode ? 'Demo Mode' : `API: ${settings.apiBaseUrl}`}
          </span>
        </footer>
      </div>

      {/* Global Toast System */}
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
