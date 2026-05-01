
import React from 'react';
import { Hazard, HazardSeverity } from '../types';
import { AlertTriangle, AlertOctagon, Info, ShieldAlert } from 'lucide-react';

interface HazardPanelProps {
  hazards: Hazard[];
}

const HazardPanel: React.FC<HazardPanelProps> = ({ hazards = [] }) => {
  if (!hazards || hazards.length === 0) return null;

  const severityStyles = {
    [HazardSeverity.LOW]: 'bg-blue-50 border-blue-200 text-blue-800',
    [HazardSeverity.MEDIUM]: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    [HazardSeverity.HIGH]: 'bg-orange-50 border-orange-200 text-orange-800',
    [HazardSeverity.CRITICAL]: 'bg-red-50 border-red-200 text-red-800',
  };

  const severityIcon = (severity: HazardSeverity) => {
      switch(severity) {
          case HazardSeverity.CRITICAL: return <AlertOctagon className="w-5 h-5" />;
          case HazardSeverity.HIGH: return <ShieldAlert className="w-5 h-5" />;
          case HazardSeverity.MEDIUM: return <AlertTriangle className="w-5 h-5" />;
          default: return <Info className="w-5 h-5" />;
      }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
       <h3 className="text-slate-500 font-medium uppercase tracking-wide text-sm mb-4 flex items-center gap-2">
         <AlertTriangle className="w-4 h-4" /> Active Hazards & Alerts
       </h3>
       <div className="space-y-3">
         {hazards.map((hazard, index) => (
           <div key={index} className={`flex items-start gap-3 p-4 rounded-lg border ${severityStyles[hazard.severity] || severityStyles[HazardSeverity.LOW]}`}>
             <div className="shrink-0 mt-0.5">
                {severityIcon(hazard.severity)}
             </div>
             <div>
               <div className="flex items-center gap-2 mb-1">
                 <span className="font-bold uppercase text-xs tracking-wider opacity-80">{hazard.type}</span>
                 <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-white/50 rounded">{hazard.severity}</span>
               </div>
               <p className="text-sm font-medium leading-snug">{hazard.message}</p>
             </div>
           </div>
         ))}
       </div>
    </div>
  );
};

export default HazardPanel;
