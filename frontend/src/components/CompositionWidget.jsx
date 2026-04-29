import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ShieldAlert, Trash2, Archive, ShieldCheck, AlertCircle, BarChart3, Database } from 'lucide-react';

export function CompositionWidget({ data }) {
  if (!data || !data.analysis) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-700">
        <Database className="w-10 h-10 text-gray-800 mb-4 animate-pulse" />
        <p className="text-sm font-medium italic">Synchronizing Neural Links...</p>
      </div>
    );
  }

  // Use the pre-calculated ROT summary from backend
  const chartData = data.rotSummary || [];

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const legend = [
    { label: 'PURGE', desc: 'Redundant/Obsolete', color: 'text-red-500', hex: '#ef4444', icon: Trash2 },
    { label: 'SECURE', desc: 'Sensitive Intel', color: 'text-pink-500', hex: '#f472b6', icon: ShieldAlert },
    { label: 'ARCHIVE', desc: 'Stale Assets', color: 'text-purple-400', hex: '#c084fc', icon: Archive },
    { label: 'KEEP', desc: 'Active Data', color: 'text-emerald-500', hex: '#10b981', icon: ShieldCheck },
  ];

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Top Header Section */}
      <div className="flex items-center justify-between px-2">
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-black mb-1">Risk Intelligence</span>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black text-white tracking-tighter">{data.riskScore}%</span>
            <span className="text-[10px] text-purple-500 font-black">INDEX</span>
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/[0.03] text-right">
          <span className="text-[8px] text-gray-500 uppercase tracking-[0.2em] font-black mb-1 block">Footprint</span>
          <span className="text-sm font-bold text-gray-100 font-mono">{formatBytes(data.totalSize)}</span>
        </div>
      </div>

      {/* FIXED CHART SECTION */}
      <div className="flex justify-center items-center py-4">
        <div className="w-48 h-48 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
                animationDuration={1000}
                startAngle={90}
                endAngle={450}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-[#0a0a0a] border border-white/10 px-3 py-2 rounded-xl shadow-2xl backdrop-blur-md">
                        <p className="text-[10px] font-black tracking-widest text-white uppercase">{payload[0].name}</p>
                        <p className="text-[10px] font-mono text-gray-400 mt-1">{formatBytes(payload[0].value)}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Inner Center Label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
             <BarChart3 className="w-5 h-5 text-gray-700 mb-1" />
             <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Analytics</span>
          </div>
        </div>
      </div>

      {/* ROT Intelligence Legend */}
      <div className="space-y-3 px-2">
         <span className="text-[10px] text-gray-600 font-black uppercase tracking-[0.3em] mb-2 block text-center">Neural Classification</span>
         <div className="grid grid-cols-2 gap-3">
           {legend.map((item, i) => (
             <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.02] border border-white/[0.02] hover:border-white/10 transition-all group/legend">
                <div className={`p-1.5 rounded-lg bg-white/[0.03] transition-transform group-hover/legend:scale-110 ${item.color}`}>
                   <item.icon className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col overflow-hidden">
                   <span className={`text-[9px] font-black tracking-widest ${item.color}`}>{item.label}</span>
                   <span className="text-[7px] text-gray-500 font-bold uppercase truncate">{item.desc}</span>
                </div>
             </div>
           ))}
         </div>
      </div>

      {/* Footer Meta */}
      <div className="px-2 pt-4 border-t border-white/[0.03] flex justify-between items-center mt-auto">
          <div className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
             <span className="text-[9px] text-gray-600 font-black uppercase tracking-widest">Logic Verified</span>
          </div>
          <div className="flex items-center gap-2">
             <span className="text-xs font-bold text-gray-300 font-mono">{data.totalFiles.toLocaleString()}</span>
             <span className="text-[9px] text-gray-600 font-black uppercase tracking-widest italic">Nodes</span>
          </div>
      </div>
    </div>
  );
}
