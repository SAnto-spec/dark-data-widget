import React from 'react';
import { Leaf, Cpu, CloudRain, ShieldCheck } from 'lucide-react';

const MetricsTab = ({ filesFound, duplicatesCount }) => {
  // Approximate conversion formulas for Members D's Sustainability impact
  const mockStoragePerFileMb = 2.4; 
  const storageReclaimedGB = ((duplicatesCount * mockStoragePerFileMb) / 1024).toFixed(2);
  const carbonSavedKg = (storageReclaimedGB * 0.4).toFixed(2); // Mock: 0.4kg CO2 per GB/year
  const energySavedKwh = (storageReclaimedGB * 1.2).toFixed(2); // Mock: 1.2 kWh per GB/server/year

  return (
    <div className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
       <div style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '8px', fontWeight: 600 }}>Impact & Sustainability</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
          Translating data bloat reduction into Environmental, Social, and Governance (ESG) metrics.
        </p>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
             <ShieldCheck size={28} color="var(--primary)" />
             <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Storage Reclaimed</span>
             <span style={{ fontSize: '1.4rem', fontWeight: 700 }}>{storageReclaimedGB} <span style={{ fontSize: '0.9rem', fontWeight: 400 }}>GB</span></span>
          </div>

          <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
             <CloudRain size={28} color="var(--secondary)" />
             <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Carbon Offset</span>
             <span style={{ fontSize: '1.4rem', fontWeight: 700 }}>{carbonSavedKg} <span style={{ fontSize: '0.9rem', fontWeight: 400 }}>kg/yr</span></span>
          </div>
          
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Cpu size={40} color="var(--warning)" />
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Energy Preserved</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{energySavedKwh} <span style={{ fontSize: '1rem', fontWeight: 400 }}>kWh</span></div>
            <div style={{ fontSize: '0.75rem', marginTop: '4px', color: 'var(--text-muted)' }}>Server idle-power recovered</div>
          </div>
        </div>

        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '16px', borderRadius: '12px', marginTop: 'auto', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <Leaf size={24} color="var(--secondary)" style={{ flexShrink: 0 }} />
          <div>
            <h5 style={{ fontSize: '0.9rem', color: 'var(--secondary)', marginBottom: '4px' }}>SDG Alignment</h5>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
              Your system cleanup directly contributes to UN Sustainable Development Goal 12 (Responsible Consumption & Production) by minimizing server resource waste.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MetricsTab;
