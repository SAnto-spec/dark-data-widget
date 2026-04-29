import React, { useState } from 'react';
import { Search, Terminal, Loader2, Cpu, Globe, Info, HardDrive, Clock, Copy, Shield, Settings2 } from 'lucide-react';

export function ScannerWidget({ onScanComplete }) {
  const [path, setPath] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(null);
  const [showMetrics, setShowMetrics] = useState(false);
  const [purgeMonths, setPurgeMonths] = useState(12);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!path.trim()) return;

    setIsScanning(true);
    setError(null);

    try {
      const result = await window.electronAPI.scanDirectory(path, purgeMonths);
      if (result.success) {
        if (onScanComplete) onScanComplete(result.stats);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Internal Core Error');
    } finally {
      setIsScanning(false);
    }
  };

  const metrics = [
    { icon: HardDrive, label: 'Capacity', detail: 'Identifies massive files (>500MB) causing storage bloat.' },
    { icon: Clock, label: 'Staleness', detail: `Flags assets unmodified for >${purgeMonths} months as dark data.` },
    { icon: Copy, label: 'Redundancy', detail: 'Detects byte-for-byte duplicates hidden in sub-folders.' },
    { icon: Shield, label: 'Security', detail: 'Scans for sensitive system extensions (.exe, .dll, .sh).' }
  ];

  return (
    <div className="flex flex-col h-full justify-between gap-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
               <Cpu className="w-6 h-6 text-purple-400" />
            </div>
            <div className="flex flex-col">
              <h4 className="text-md font-bold text-white tracking-tight">Recursive Ingestion</h4>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black">Core Engine</span>
            </div>
          </div>
          <button 
            onClick={() => setShowMetrics(!showMetrics)}
            className={`p-2.5 rounded-xl border transition-all ${showMetrics ? 'bg-purple-500/20 border-purple-500/40 text-purple-400' : 'bg-white/[0.02] border-white/[0.05] text-gray-600'}`}
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>

        {showMetrics ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
             <div className="p-4 rounded-[2rem] bg-white/[0.02] border border-white/5 space-y-3">
                <div className="flex justify-between items-center px-1">
                   <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Purge Threshold</span>
                   <span className="text-xs font-bold text-purple-500">{purgeMonths} Months</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="60" 
                  value={purgeMonths}
                  onChange={(e) => setPurgeMonths(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-[#1a1a1a] rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
                <p className="text-[9px] text-gray-600 italic px-1">Files not modified in {purgeMonths} months will be moved to the PURGE list.</p>
             </div>

             <div className="grid grid-cols-2 gap-3">
                {metrics.map((m, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-white/[0.02] border border-white/[0.03] flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <m.icon className="w-3 h-3 text-purple-400" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{m.label}</span>
                      </div>
                      <p className="text-[9px] text-gray-600 leading-tight">{m.detail}</p>
                  </div>
                ))}
             </div>
          </div>
        ) : (
          <div className="space-y-4">
             <div className="flex flex-col gap-2">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black">Target Filepath</span>
                <form onSubmit={handleScan} className="relative">
                  <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                  <input
                    type="text"
                    value={path}
                    onChange={(e) => setPath(e.target.value)}
                    placeholder="E.g. C:\Archives"
                    className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-sm font-mono text-current focus:outline-none focus:border-purple-500/50 transition-all"
                  />
                </form>
             </div>

             <button
              onClick={handleScan}
              disabled={isScanning || !path.trim()}
              className="w-full glass-btn primary py-4 shadow-lg shadow-purple-500/10 flex items-center justify-center gap-3 active:scale-[0.98] transition-transform"
            >
              {isScanning ? (
                <Loader2 className="animate-spin w-5 h-5 text-black" />
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  <span className="tracking-widest uppercase text-xs font-black">Run Intelligence Scan</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-white/[0.03]">
         <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full animate-pulse ${isScanning ? 'bg-purple-500' : 'bg-emerald-500'}`}></div>
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{isScanning ? "Processing" : "Ready"}</span>
         </div>
         <span className="text-[10px] text-gray-600 font-black uppercase tracking-widest flex items-center gap-2">
            <Globe className="w-3 h-3" /> INTEL-GATEWAY V1.3
         </span>
      </div>
    </div>
  );
}
