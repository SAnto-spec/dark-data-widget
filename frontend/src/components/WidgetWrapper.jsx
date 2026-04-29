import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';

export function WidgetWrapper({ id, title, children, isExpanded, onToggleExpand }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 1,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      className={`glass-panel flex flex-col group transition-all duration-700 overflow-hidden relative ${
        isExpanded 
          ? 'col-span-full row-span-3 h-[850px] z-40' 
          : isCollapsed 
            ? 'col-span-1 h-[90px]' 
            : 'col-span-1 h-[520px]'
      } ${isDragging ? 'opacity-30 scale-95 shadow-2xl' : ''}`}
    >
      {/* Premium Header */}
      <div className="flex items-center justify-between p-6 bg-white/[0.02] border-b border-white/[0.03] drag-region z-10">
        <div className="flex items-center gap-4">
           <div 
            {...attributes} 
            {...listeners} 
            className="p-2.5 rounded-xl bg-white/[0.03] text-gray-600 hover:text-purple-400 hover:bg-purple-500/10 cursor-grab active:cursor-grabbing transition-all no-drag shadow-inner"
          >
            <GripVertical className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <h3 className="text-[11px] font-black text-gray-400 tracking-[0.2em] uppercase">{title}</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <div className={`w-1.5 h-1.5 rounded-full ${isCollapsed ? 'bg-purple-500 shadow-[0_0_8px_rgba(167,139,250,0.5)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`}></div>
              <span className="text-[9px] text-gray-600 font-bold uppercase tracking-widest">{isCollapsed ? "Paused" : "Live"}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3 no-drag">
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`group/btn flex items-center justify-center w-10 h-10 rounded-xl transition-all border ${
              isCollapsed 
              ? 'bg-purple-500 border-purple-400 text-black shadow-lg shadow-purple-500/20' 
              : 'bg-white/5 border-white/[0.05] text-gray-400 hover:border-purple-500/30 hover:text-white'
            }`}
            title={isCollapsed ? "Show Content" : "Hide Content"}
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          
          <button 
            onClick={() => {
              setIsCollapsed(false);
              onToggleExpand(id);
            }}
            className={`group/btn flex items-center justify-center w-10 h-10 rounded-xl transition-all border ${
              isExpanded 
              ? 'bg-purple-500 border-purple-400 text-black shadow-lg shadow-purple-500/20' 
              : 'bg-white/5 border-white/[0.05] text-gray-400 hover:border-purple-500/30 hover:text-white'
            }`}
            title={isExpanded ? "Exit Fullscreen" : "Expand Fullscreen"}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Content Area - Optimized for Scrolling */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex-1 flex flex-col min-h-0 bg-transparent"
          >
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pt-4 pb-12">
              {children}
            </div>
            
            {/* Bottom Gradient Fade to show scrollable area */}
            {!isExpanded && (
              <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[var(--bg-dark)] to-transparent pointer-events-none"></div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
