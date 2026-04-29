import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { Shield, LayoutDashboard, Terminal, Search, Activity, User, Plus, Sun, Moon } from 'lucide-react';

import { WidgetWrapper } from './components/WidgetWrapper';
import { ScannerWidget } from './components/ScannerWidget';
import { CompositionWidget } from './components/CompositionWidget';
import { RiskWidget } from './components/RiskWidget';

const initialWidgets = [
  { id: 'scanner', title: 'Asset Ingestion', component: ScannerWidget },
  { id: 'composition', title: 'Data Portfolio', component: CompositionWidget },
  { id: 'risk', title: 'Intelligence Report', component: RiskWidget },
];

function App() {
  const [widgets, setWidgets] = useState(initialWidgets);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };
  const [expandedWidget, setExpandedWidget] = useState(null);
  const [scanData, setScanData] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setWidgets((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const toggleExpand = (id) => {
    setExpandedWidget(expandedWidget === id ? null : id);
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-dark)] transition-colors duration-500">
      <div className="bg-mesh"></div>
      
      {/* Sidebar - Inspired by UI */}
      <div className="fixed left-0 top-0 bottom-0 w-24 border-r border-white/[0.03] bg-white/[0.02] backdrop-blur-3xl flex flex-col items-center py-12 gap-10 z-50">
        <div className="w-12 h-12 rounded-[1.25rem] bg-purple-500 flex items-center justify-center shadow-lg shadow-purple-500/10 mb-2">
           <Shield className="w-6 h-6 text-black fill-black" />
        </div>
        <div className="flex flex-col gap-8">
          <button className="text-purple-400 opacity-100"><LayoutDashboard className="w-6 h-6" /></button>
          <button className="text-gray-600 hover:text-gray-400 transition-colors"><Terminal className="w-6 h-6" /></button>
          <button className="text-gray-600 hover:text-gray-400 transition-colors"><Search className="w-6 h-6" /></button>
          <button className="text-gray-600 hover:text-gray-400 transition-colors"><Activity className="w-6 h-6" /></button>
        </div>
        
        <div className="mt-auto flex flex-col items-center gap-8 pb-4">
           <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-500"><Plus className="w-5 h-5" /></button>
           <button className="w-12 h-12 rounded-full bg-[#151515] flex items-center justify-center text-gray-600 border border-white/5"><User className="w-6 h-6" /></button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="pl-24">
        {/* Top Header */}
        <header className="h-24 drag-region flex items-center justify-between px-12 border-b border-white/[0.03]">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
          </div>
          <div className="flex items-center gap-6 no-drag">
            <button 
              onClick={toggleTheme}
              className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.05] hover:border-purple-500/30 text-gray-400 hover:text-white transition-all shadow-lg"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-blue-500" />}
            </button>
             <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                System Status: <span className="text-purple-400 ml-1">Live Intelligence</span>
             </div>
             <button className="w-12 h-12 rounded-2xl bg-[#111111] border border-white/5 flex items-center justify-center text-gray-400">
                <Activity className="w-5 h-5" />
             </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-12 pb-32 max-w-[1700px] mx-auto min-h-screen overflow-y-auto">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 auto-rows-max">
              <SortableContext
                items={widgets.map(w => w.id)}
                strategy={rectSortingStrategy}
              >
                {widgets.map((widget) => {
                  const WidgetComponent = widget.component;
                  return (
                    <WidgetWrapper
                      key={widget.id}
                      id={widget.id}
                      title={widget.title}
                      isExpanded={expandedWidget === widget.id}
                      onToggleExpand={toggleExpand}
                    >
                      <WidgetComponent 
                        onScanComplete={(data) => setScanData(data)}
                        data={scanData}
                      />
                    </WidgetWrapper>
                  );
                })}
              </SortableContext>
            </div>
          </DndContext>
        </main>
      </div>
    </div>
  );
}

export default App;
