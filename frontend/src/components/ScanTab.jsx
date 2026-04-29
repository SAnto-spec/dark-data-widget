import React, { useState, useEffect } from 'react';
import { HardDrive, Server, Smartphone, Loader2 } from 'lucide-react';

const ScanTab = ({ setScanComplete, setFilesFound, filesFound, scanComplete }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [currentPath, setCurrentPath] = useState('');
  
  const mockPaths = [
    '/System/Volumes/Data/Documents',
    '/Users/admin/Downloads/old_temp',
    '/var/log/system.log',
    '/Users/admin/Pictures/Raw',
    '/Docker/Volumes/orphan_data',
    'Scanning deep directories...'
  ];

  const handleScan = () => {
    if (scanComplete) return;
    setIsScanning(true);
    let step = 0;
    
    // Mock recursive storage scanning 
    const interval = setInterval(() => {
      setCurrentPath(mockPaths[step % mockPaths.length]);
      setFilesFound(prev => prev + Math.floor(Math.random() * 450) + 100);
      step++;
      
      if (step >= 20) {
        clearInterval(interval);
        setIsScanning(false);
        setScanComplete(true);
        setCurrentPath('Scan Complete: All local drives analyzed.');
      }
    }, 200);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '8px', fontWeight: 600 }}>Discovery Engine</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
          Initializing recursive storage scanning. We will map file paths, sizes, creation dates, and ignore system-protected directories.
        </p>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        
        {/* Radar/Scan Animation Area */}
        <div style={{
          width: '180px',
          height: '180px',
          borderRadius: '50%',
          border: '2px solid rgba(99, 102, 241, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          marginBottom: '32px',
          boxShadow: isScanning ? '0 0 40px rgba(99, 102, 241, 0.2)' : 'none',
          transition: 'all 0.3s ease'
        }}>
          {isScanning && (
            <div style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              border: '2px dashed var(--primary)',
              animation: 'spin 4s linear infinite',
              opacity: 0.5
            }} />
          )}
          {scanComplete ? (
            <HardDrive size={64} color="var(--secondary)" />
          ) : (
            <HardDrive size={64} color={isScanning ? 'var(--primary)' : 'var(--text-muted)'} className={isScanning ? 'animate-pulse-glow' : ''} />
          )}
        </div>

        {/* Status Metrics */}
        <div style={{ width: '100%', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Files Assessed</span>
            <span style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '1.1rem' }}>{filesFound.toLocaleString()}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Current Path</span>
          </div>
          <div style={{ 
            marginTop: '4px', 
            fontSize: '0.75rem', 
            color: 'var(--primary)',
            fontFamily: 'monospace',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            height: '16px'
          }}>
            {isScanning ? <span style={{ display: 'flex', gap: '4px', alignItems: 'center' }}><Loader2 size={12} className="lucide-spin" /> {currentPath}</span> : currentPath || 'Awaiting command...'}
          </div>
        </div>

        {/* Action Button */}
        <button 
          className={`glass-btn ${scanComplete ? '' : 'primary'}`} 
          style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
          onClick={handleScan}
          disabled={isScanning || scanComplete}
        >
          {isScanning ? 'Scanning Directory Tree...' : scanComplete ? 'System Mapped ✓' : 'Start Full System Scan'}
        </button>

      </div>
      
      {/* Required keyframes snippet for inline spin */}
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .lucide-spin { animation: spin 1.5s linear infinite; }
      `}</style>
    </div>
  );
};

export default ScanTab;
