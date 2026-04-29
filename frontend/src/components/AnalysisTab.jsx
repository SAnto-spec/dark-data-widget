import React, { useEffect, useState } from 'react';
import { Fingerprint, AlertTriangle, FileWarning, Clock } from 'lucide-react';

const AnalysisTab = ({ scanComplete, filesFound, setRiskScore, setDuplicatesCount }) => {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  
  // Local state for UI mapping
  const [localScore, setLocalScore] = useState(0);
  const [localDups, setLocalDups] = useState(0);

  useEffect(() => {
    if (scanComplete && !analysisComplete && !analyzing) {
      setAnalyzing(true);
      
      let step = 0;
      const interval = setInterval(() => {
        step += 5;
        setLocalScore(step); // Mock risk score increment
        
        if (step >= 84) { // Finish at 84 risk score
          clearInterval(interval);
          setAnalyzing(false);
          setAnalysisComplete(true);
          const finalSubScore = 84;
          const finalDups = Math.floor(filesFound * 0.35); // 35% are duplicates
          setLocalScore(finalSubScore);
          setLocalDups(finalDups);
          setRiskScore(finalSubScore);
          setDuplicatesCount(finalDups);
        }
      }, 100);
      
      return () => clearInterval(interval);
    }
  }, [scanComplete]);

  if (!scanComplete) {
    return (
      <div className="animate-fade-in" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', opacity: 0.5 }}>
        <AlertTriangle size={48} style={{ marginBottom: '16px' }} />
        <p>Awaiting Intelligence.</p>
        <p style={{ fontSize: '0.8rem' }}>Please run the Storage Scanner first.</p>
      </div>
    );
  }

  const getRiskColor = (score) => {
    if (score < 30) return 'var(--secondary)';
    if (score < 70) return 'var(--warning)';
    return 'var(--danger)';
  };

  return (
    <div className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
       <div style={{ marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '8px', fontWeight: 600 }}>Risk Intelligence</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
          Classifying metadata, detecting hash collisions (exact duplicates), and evaluating age vs. usage frequency.
        </p>
      </div>

      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '20px', 
        padding: '20px', 
        background: 'rgba(0,0,0,0.2)', 
        borderRadius: '16px',
        marginBottom: '20px'
      }}>
        {/* Gauge Mock */}
        <div style={{
          height: '100px', width: '100px', borderRadius: '50%', border: `8px solid ${getRiskColor(localScore)}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
          boxShadow: `0 0 20px ${getRiskColor(localScore)}40`
        }}>
          <span style={{ fontSize: '2rem', fontWeight: 700 }}>{localScore}</span>
        </div>
        <div>
          <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem' }}>Global Risk Score</h4>
          <span style={{ fontSize: '0.8rem', color: getRiskColor(localScore) }}>
            {localScore > 75 ? 'Critical Bloat Level' : localScore > 40 ? 'Moderate Alert' : 'Healthy System'}
          </span>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Fingerprint size={24} color="var(--primary)" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>Exact Duplicates</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Hash-matched collisions</div>
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{localDups.toLocaleString()}</div>
        </div>

        <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Clock size={24} color="var(--warning)" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>Stagnant Files</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No access in &gt; 3 years</div>
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{Math.floor(filesFound * 0.22).toLocaleString()}</div>
        </div>

        <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <FileWarning size={24} color="var(--danger)" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>Obsolete Formats</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>.tmp, .bak, old installers</div>
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{Math.floor(filesFound * 0.15).toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisTab;
