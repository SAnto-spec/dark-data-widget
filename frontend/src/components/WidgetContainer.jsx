import React, { useState, useEffect } from 'react';
import ScanTab from './ScanTab';
import AnalysisTab from './AnalysisTab';
import DeletionTab from './DeletionTab';
import MetricsTab from './MetricsTab';
import { Search, Activity, Trash2, PieChart, ShieldAlert, Maximize2, Minimize2, X } from 'lucide-react';

const WidgetContainer = () => {
  const [activeTab, setActiveTab] = useState('scan');
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Mock State across the widget
  const [scanComplete, setScanComplete] = useState(false);
  const [filesFound, setFilesFound] = useState(0);
  const [duplicatesCount, setDuplicatesCount] = useState(0);
  const [riskScore, setRiskScore] = useState(0);

  const tabs = [
    { id: 'scan', icon: Search, label: 'Scan' },
    { id: 'analysis', icon: Activity, label: 'Analyze' },
    { id: 'deletion', icon: Trash2, label: 'Clean' },
    { id: 'metrics', icon: PieChart, label: 'Impact' },
  ];

  const handleResize = (expanded) => {
    setIsExpanded(expanded);
    if (window.electronAPI) {
      if (expanded) {
        window.electronAPI.resizeWidget(420, 650);
      } else {
        window.electronAPI.resizeWidget(250, 60);
      }
    }
  };

  const handleClose = () => {
    if (window.close) {
      window.close();
    }
  };

  // COMPACT VIEW
  if (!isExpanded) {
    return (
      <div className="glass-panel drag-region" style={{
        width: '250px',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        justifyContent: 'space-between',
        cursor: 'pointer'
      }} onClick={(e) => {
        // Prevent click if they clicked the close button
        if(e.target.closest('.close-btn')) return;
        handleResize(true);
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            height: '12px', width: '12px', borderRadius: '50%',
            backgroundColor: riskScore > 70 ? 'var(--danger)' : scanComplete ? 'var(--secondary)' : 'var(--warning)',
            boxShadow: `0 0 8px ${riskScore > 70 ? 'var(--danger)' : scanComplete ? 'var(--secondary)' : 'var(--warning)'}`
          }} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Dark Data Widget</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {scanComplete ? `Risk Score: ${riskScore}` : 'Not Scanned'}
            </span>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '8px' }} className="no-drag">
           <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
             <Maximize2 size={16} />
           </button>
           <button className="close-btn" onClick={handleClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
             <X size={16} />
           </button>
        </div>
      </div>
    );
  }

  // EXPANDED VIEW
  return (
    <div style={{
      width: '420px',
      height: '650px',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden'
    }} className="glass-panel">
      
      {/* Header with Drag Region */}
      <div className="drag-region" style={{
        padding: '20px',
        borderBottom: '1px solid var(--glass-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(0,0,0,0.2)'
      }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, margin: 0 }}>Dark Data Detector</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>System Intelligence</span>
        </div>
        <div className="no-drag" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button onClick={() => handleResize(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <Minimize2 size={18} />
          </button>
          <button onClick={handleClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', position: 'relative' }} className="no-drag">
        {activeTab === 'scan' && <ScanTab 
          setScanComplete={setScanComplete} 
          setFilesFound={setFilesFound}
          filesFound={filesFound}
          scanComplete={scanComplete}
        />}
        {activeTab === 'analysis' && <AnalysisTab 
          scanComplete={scanComplete}
          filesFound={filesFound}
          setRiskScore={setRiskScore}
          setDuplicatesCount={setDuplicatesCount}
        />}
        {activeTab === 'deletion' && <DeletionTab 
          scanComplete={scanComplete}
          duplicatesCount={duplicatesCount}
          riskScore={riskScore}
        />}
        {activeTab === 'metrics' && <MetricsTab 
          filesFound={filesFound}
          duplicatesCount={duplicatesCount}
        />}
      </div>

      {/* Interactive Dock Navigation */}
      <div className="no-drag" style={{
        padding: '12px 20px',
        borderTop: '1px solid var(--glass-border)',
        display: 'flex',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(15, 23, 42, 0.4)',
        borderBottomLeftRadius: '16px',
        borderBottomRightRadius: '16px',
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              background: 'transparent',
              border: 'none',
              color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              transform: activeTab === tab.id ? 'translateY(-2px)' : 'none'
            }}
          >
            <div style={{
              padding: '8px',
              borderRadius: '8px',
              backgroundColor: activeTab === tab.id ? 'rgba(99, 102, 241, 0.1)' : 'transparent'
            }}>
              <tab.icon size={20} />
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 500 }}>{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default WidgetContainer;
