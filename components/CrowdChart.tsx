
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CrowdData, CrowdLevel } from '../types';
import { Users, BrainCircuit } from 'lucide-react';

interface CrowdChartProps {
  data: CrowdData;
}

const CrowdChart: React.FC<CrowdChartProps> = ({ data }) => {
  // Map level enum to color for badge
  const levelColors = {
    [CrowdLevel.QUIET]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    [CrowdLevel.MODERATE]: 'bg-sky-100 text-sky-700 border-sky-200',
    [CrowdLevel.BUSY]: 'bg-amber-100 text-amber-700 border-amber-200',
    [CrowdLevel.JAM_PACKED]: 'bg-rose-100 text-rose-700 border-rose-200',
  };

  const trendData = data?.trend || [];
  const chartData = trendData.map(t => ({
      ...t,
      levelValue: t.level
  }));

  return (
    <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 h-full flex flex-col min-h-[420px]">
      <div className="flex justify-between items-start mb-6">
        <div>
           <h3 className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-2 mb-1.5">
             <Users className="w-3.5 h-3.5" /> Crowd Density Forecast
           </h3>
           <div className="flex items-center gap-3">
             <span className="text-3xl font-black text-slate-800 tracking-tighter uppercase">{data.current}</span>
           </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className={`text-[10px] font-black px-3 py-1 rounded-full border shadow-sm ${levelColors[data.current]}`}>
            REAL-TIME FEED
          </span>
          <span className="text-[9px] text-slate-400 font-mono font-bold flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
            <BrainCircuit className="w-3.5 h-3.5" /> NEURAL v4.2
          </span>
        </div>
      </div>

      <div className="text-xs text-indigo-900 mb-8 bg-gradient-to-br from-indigo-50/50 to-sky-50/50 p-4 rounded-2xl border border-indigo-100/30 relative">
        <div className="absolute -top-2.5 left-5 px-3 bg-white text-[9px] font-black text-indigo-500 border border-indigo-100 rounded-lg tracking-tighter shadow-sm">
            PROPHET PREDICTION ENGINE
        </div>
        <p className="italic leading-relaxed font-semibold text-slate-600">"{data.predictionText}"</p>
      </div>

      {/* Wrapper with min-width: 0 to fix Recharts measurement bug in flex containers */}
      <div className="w-full flex-grow min-h-[240px] relative min-w-0">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorLevel" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 800}} 
                  dy={10}
              />
              <YAxis 
                  hide 
                  domain={[0, 100]}
              />
              <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: '1px solid #e2e8f0', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(8px)'
                  }}
                  labelStyle={{ color: '#6366f1', marginBottom: '4px' }}
                  formatter={(value: number) => [`${value}% Intensity`, 'Density']}
              />
              <Area 
                  type="monotone" 
                  dataKey="levelValue" 
                  stroke="#6366f1" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorLevel)" 
                  animationDuration={2000}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Insufficient temporal data for projection
          </div>
        )}
      </div>
      <p className="text-center text-[9px] font-black text-slate-400 mt-6 uppercase tracking-[0.3em] opacity-40">
        Synchronized with historical seasonality & local events
      </p>
    </div>
  );
};

export default CrowdChart;
