import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { RiskBadge, PredictionBadge } from '../common/RiskBadge';
import { DefangedUrl } from '../common/DefangedUrl';
import {
  History,
  Search,
  Download,
  Trash2,
  Eye,
  ShieldAlert,
  ShieldCheck,
  FileSpreadsheet,
  AlertOctagon
} from 'lucide-react';

type FilterType = 'all' | 'phishing' | 'legitimate' | 'high_risk';

export const ScanHistoryView: React.FC = () => {
  const { scanHistory, selectScanForInspection, deleteScan, clearHistory, addToast } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  // Filtered & Searched Data
  const filteredHistory = useMemo(() => {
    return scanHistory.filter(item => {
      // Search filter
      const matchesSearch =
        item.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.features.domain.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      // Category filter
      if (activeFilter === 'phishing') return item.prediction === 'phishing';
      if (activeFilter === 'legitimate') return item.prediction === 'legitimate';
      if (activeFilter === 'high_risk') return item.risk_level === 'HIGH' || item.risk_level === 'CRITICAL';

      return true;
    });
  }, [scanHistory, searchTerm, activeFilter]);

  const handleExportCsv = () => {
    if (filteredHistory.length === 0) {
      addToast('warning', 'No Records to Export', 'There are no matching scan records.');
      return;
    }

    const headers = ['ID', 'URL', 'Prediction', 'Risk Score', 'Risk Level', 'Confidence', 'Domain', 'Protocol', 'Timestamp'];
    const rows = filteredHistory.map(item => [
      item.id,
      `"${item.url.replace(/"/g, '""')}"`,
      item.prediction,
      item.risk_score,
      item.risk_level,
      (item.confidence * 100).toFixed(1) + '%',
      `"${item.features.domain}"`,
      item.features.protocol,
      item.timestamp,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `phishguard_telemetry_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', 'Export Completed', `Exported ${filteredHistory.length} scan records as CSV.`);
  };

  const handleExportJson = () => {
    if (filteredHistory.length === 0) return;
    const blob = new Blob([JSON.stringify(filteredHistory, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `phishguard_telemetry_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    addToast('success', 'Export Completed', `Exported ${filteredHistory.length} records as JSON.`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header and Controls */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#0B1120] border border-slate-800/80 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <History className="w-4 h-4" />
              </span>
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                Scan Records
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Scan History
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Search and review previously scanned URLs, risk scores, and security results.
            </p>
          </div>

          {/* Action buttons: Export & Clear */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/60 text-xs font-mono transition-colors"
              title="Export as CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-400" />
              <span>CSV</span>
            </button>

            <button
              onClick={handleExportJson}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/60 text-xs font-mono transition-colors"
              title="Export as JSON"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>JSON</span>
            </button>

            {scanHistory.length > 0 && (
              <button
                onClick={clearHistory}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/40 text-red-400 border border-red-500/30 text-xs font-mono transition-colors"
                title="Clear all local history"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by URL or domain name..."
              className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 transition-colors"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all shrink-0 ${
                activeFilter === 'all'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              All ({scanHistory.length})
            </button>

            <button
              onClick={() => setActiveFilter('phishing')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all shrink-0 ${
                activeFilter === 'phishing'
                  ? 'bg-red-500/20 text-red-300 border border-red-500/40 font-semibold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <ShieldAlert className="w-3 h-3 text-red-400" />
              <span>Phishing ({scanHistory.filter(s => s.prediction === 'phishing').length})</span>
            </button>

            <button
              onClick={() => setActiveFilter('legitimate')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all shrink-0 ${
                activeFilter === 'legitimate'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>Safe ({scanHistory.filter(s => s.prediction === 'legitimate').length})</span>
            </button>

            <button
              onClick={() => setActiveFilter('high_risk')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all shrink-0 ${
                activeFilter === 'high_risk'
                  ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40 font-semibold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <AlertOctagon className="w-3 h-3 text-orange-400" />
              <span>High Risk ({scanHistory.filter(s => s.risk_level === 'HIGH' || s.risk_level === 'CRITICAL').length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800/80 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                <th className="py-3 px-3">Scanned URL</th>
                <th className="py-3 px-3">Result</th>
                <th className="py-3 px-3">Risk Score</th>
                <th className="py-3 px-3">Risk Level</th>
                <th className="py-3 px-3">Confidence</th>
                <th className="py-3 px-3">Date & Time</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs font-sans">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 font-mono">
                    No scan entries matched the current search filter.
                  </td>
                </tr>
              ) : (
                filteredHistory.map(item => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-800/30 transition-colors group cursor-pointer"
                    onClick={() => selectScanForInspection(item)}
                  >
                    <td className="py-3 px-3 max-w-xs sm:max-w-sm">
                      <DefangedUrl url={item.url} truncate={true} />
                      <div className="text-[10px] text-slate-500 font-mono mt-1">
                        Domain: {item.features.domain} • Protocol: {item.features.protocol}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <PredictionBadge prediction={item.prediction} size="sm" />
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`font-mono font-bold text-sm ${
                          item.risk_score >= 60
                            ? 'text-red-400'
                            : item.risk_score >= 40
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {item.risk_score}/100
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <RiskBadge level={item.risk_level} size="sm" />
                    </td>

                    <td className="py-3 px-3 font-mono text-cyan-300">
                      {(item.confidence * 100).toFixed(1)}%
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                      <div>
                        {new Date(item.timestamp).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                      <div className="text-slate-500">
                        {new Date(item.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => selectScanForInspection(item)}
                          className="p-1.5 rounded bg-slate-800/80 hover:bg-cyan-500/20 hover:text-cyan-300 text-slate-300 border border-slate-700/60 transition-colors"
                          title="Open Full Analysis Report"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => deleteScan(item.id)}
                          className="p-1.5 rounded bg-slate-800/80 hover:bg-red-500/20 hover:text-red-300 text-slate-400 border border-slate-700/60 transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>Showing {filteredHistory.length} of {scanHistory.length} scan records</span>
          <span>Click any row to view the full scan report</span>
        </div>
      </div>
    </div>
  );
};
