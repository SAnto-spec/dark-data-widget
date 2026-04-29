import React, { useState } from 'react';
import { Trash2, ShieldCheck, AlertCircle, FileText, Loader2, ShieldAlert, Archive, Trash, Search, Filter } from 'lucide-react';

export function RiskWidget({ data }) {
  const [activeTab, setActiveTab] = useState('ALL');
  const [deletingPath, setDeletingPath] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  if (!data || !data.analysis || data.analysis.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-700">
        <p className="text-sm font-medium italic">Detective Intelligence Offline</p>
      </div>
    );
  }

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handlePurge = async (filePath) => {
    if (!window.confirm(`PERMANENT PURGE\n\nAre you sure you want to delete:\n${filePath}`)) return;
    
    setDeletingPath(filePath);
    try {
      const result = await window.electronAPI.deleteFile(filePath);
      if (result.success) {
        alert('Target neutralized.');
      } else {
        alert('Countermeasure failed: ' + result.error);
      }
    } catch (err) {
      alert('System failure.');
    } finally {
      setDeletingPath(null);
    }
  };

  const filteredData = data.analysis.filter(file => {
    const matchesTab = activeTab === 'ALL' || file.recommendation === activeTab;
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          file.path.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const stats = {
    PURGE: data.analysis.filter(f => f.recommendation === 'PURGE').length,
    SECURE: data.analysis.filter(f => f.recommendation === 'SECURE').length,
    ARCHIVE: data.analysis.filter(f => f.recommendation === 'ARCHIVE').length,
    KEEP: data.analysis.filter(f => f.recommendation === 'KEEP').length,
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Search & Statistics Bar */}
      <div className="flex flex-col gap-4">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 group-focus-within:text-purple-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search Intelligence Database..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/[0.03] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs font-mono text-current focus:outline-none focus:border-purple-500/50 transition-all"
          />
        </div>

        {/* Tabbed Segregation Engine */}
        <div className="flex gap-1.5 overflow-x-auto custom-scrollbar pb-2">
           {[ 'ALL', 'PURGE', 'SECURE', 'ARCHIVE', 'KEEP' ].map(tab => (
             <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all border flex items-center gap-2 whitespace-nowrap ${
                 activeTab === tab 
                 ? 'bg-purple-500 border-purple-400 text-black shadow-[0_0_15px_rgba(167,139,250,0.3)]' 
                 : 'bg-white/5 border-white/5 text-gray-500 hover:bg-white/10'
               }`}
             >
               {tab}
               <span className={`px-1.5 py-0.5 rounded-lg text-[8px] ${activeTab === tab ? 'bg-black/20 text-black' : 'bg-white/10 text-gray-400'}`}>
                  {tab === 'ALL' ? data.analysis.length : stats[tab]}
               </span>
             </button>
           ))}
        </div>
      </div>
      
      {/* Segmented Data View */}
      <div className="flex-1 space-y-3">
        {filteredData.length === 0 ? (
          <div className="py-12 text-center">
             <Filter className="w-8 h-8 text-gray-700 mx-auto mb-3" />
             <p className="text-xs text-gray-600 font-bold uppercase tracking-widest">No matching assets found in this segment</p>
          </div>
        ) : (
          filteredData.map((file, index) => (
            <div key={index} className="flex flex-col p-5 rounded-[2rem] bg-white/[0.02] border border-white/[0.04] hover:border-purple-500/20 transition-all group/item">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-start gap-4 overflow-hidden">
                  <div className={`p-3 rounded-2xl bg-white/[0.03] shadow-inner flex-shrink-0 ${
                    file.recommendation === 'PURGE' ? 'text-red-500' : 
                    file.recommendation === 'SECURE' ? 'text-pink-500' : 
                    file.recommendation === 'ARCHIVE' ? 'text-purple-400' : 'text-emerald-500'
                  }`}>
                     {file.recommendation === 'PURGE' ? <Trash className="w-4 h-4" /> : 
                      file.recommendation === 'SECURE' ? <ShieldAlert className="w-4 h-4" /> : 
                      file.recommendation === 'ARCHIVE' ? <Archive className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold text-current truncate group-hover/item:text-purple-400 transition-colors" title={file.name}>{file.name}</p>
                    <p className="text-[10px] text-gray-600 truncate font-mono mt-1">{file.path}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-bold text-gray-100 font-mono">{formatBytes(file.size)}</p>
                  <p className={`text-[8px] font-black uppercase tracking-[0.2em] mt-1.5 ${
                    file.severity === 'high' ? 'text-pink-500' : 
                    file.severity === 'medium' ? 'text-red-400' : 'text-purple-500'
                  }`}>
                     {file.reason}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-white/[0.03]">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-[9px] text-gray-600">
                    <FileText className="w-3 h-3" />
                    <span>{new Date(file.modifiedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  {file.recommendation === 'PURGE' && (
                    <button 
                      onClick={() => handlePurge(file.path)}
                      disabled={deletingPath === file.path}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-[10px] font-black tracking-widest transition-all shadow-lg shadow-red-600/10 disabled:opacity-50 no-drag"
                    >
                      {deletingPath === file.path ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      PURGE TARGET
                    </button>
                  )}
                  {file.recommendation === 'SECURE' && (
                     <div className="px-4 py-2 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 text-[10px] font-black tracking-widest">
                      ENCRYPT ASSET
                    </div>
                  )}
                  {(file.recommendation === 'KEEP' || file.recommendation === 'ARCHIVE') && (
                    <div className="px-4 py-2 rounded-xl bg-white/5 text-gray-600 text-[10px] font-black tracking-widest border border-white/5">
                      {file.recommendation === 'KEEP' ? 'TRUSTED' : 'STALE'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
