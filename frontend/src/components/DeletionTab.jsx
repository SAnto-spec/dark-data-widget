import React, { useState } from 'react';
import { ShieldAlert, Trash2, CheckCircle2, History } from 'lucide-react';

const DeletionTab = ({ scanComplete, duplicatesCount, riskScore }) => {
  const [deleteStage, setDeleteStage] = useState('none'); // none, soft, hard
  const [logs, setLogs] = useState([]);

  if (!scanComplete || riskScore === 0) {
     return (
      <div className="animate-fade-in" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', opacity: 0.5 }}>
        <History size={48} style={{ marginBottom: '16px' }} />
        <p>No actionable data.</p>
        <p style={{ fontSize: '0.8rem', textAlign: 'center' }}>Analyze the storage first to enable safe deletion workflows.</p>
      </div>
    );
  }

  const handleSoftDelete = () => {
    setDeleteStage('soft');
    setLogs(prev => [{ time: new Date().toLocaleTimeString(), msg: `Quarantined ${duplicatesCount} duplicate files. 30-day retention initialized.` }, ...prev]);
  };

  const handleHardDelete = () => {
    if (window.confirm('WARNING: Hard deletion is irreversible. Are you sure you want to permanently erase quarantined files?')) {
      setDeleteStage('hard');
      setLogs(prev => [{ time: new Date().toLocaleTimeString(), msg: `PERMANENT ERASE: Removed ${duplicatesCount} files. Storage reclaimed.` }, ...prev]);
    }
  };

  return (
    <div className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '8px', fontWeight: 600 }}>Ethics & Execution</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
          Safe deletion workflows. Multi-stage approvals to prevent catastrophic data loss.
        </p>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Action Panel */}
        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '16px', textAlign: 'center' }}>
          <ShieldAlert size={40} color="var(--warning)" style={{ marginBottom: '12px' }} />
          <h4 style={{ marginBottom: '4px' }}>{duplicatesCount} Redundant Files Tagged</h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Action required. Proceeding with deletion will route files to temporary quarantine.
          </p>

          {deleteStage === 'none' && (
            <button className="glass-btn primary" style={{ width: '100%', padding: '12px' }} onClick={handleSoftDelete}>
               <Trash2 size={16} /> Send to Quarantine
            </button>
          )}

          {deleteStage === 'soft' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--warning)', marginBottom: '16px' }}>
                <CheckCircle2 size={16} /> Files in 30-day Soft-Delete state
              </div>
              <button className="glass-btn danger" style={{ width: '100%', padding: '12px' }} onClick={handleHardDelete}>
                <Trash2 size={16} /> Force Hard Delete Now
              </button>
            </div>
          )}

          {deleteStage === 'hard' && (
             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--secondary)' }}>
             <CheckCircle2 size={24} /> Eradication complete
           </div>
          )}
        </div>

        {/* Audit Log */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h5 style={{ fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-muted)' }}>Audit Log</h5>
          <div className="glass-panel" style={{ flex: 1, background: 'rgba(15, 23, 42, 0.6)', padding: '12px', overflowY: 'auto' }}>
            {logs.length === 0 ? (
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.2)' }}>No actions logged yet.</span>
            ) : (
              logs.map((log, i) => (
                <div key={i} style={{ fontSize: '0.8rem', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'var(--primary)', fontFamily: 'monospace' }}>[{log.time}]</span>
                  <span style={{ color: log.msg.includes('PERMANENT') ? 'var(--danger)' : 'var(--text-main)'}}>{log.msg}</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default DeletionTab;
