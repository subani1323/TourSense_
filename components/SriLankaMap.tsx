
import React, { useMemo } from 'react';

interface SriLankaMapProps {
  analyzing: boolean;
  targetLocation?: string;
}

const SriLankaMap: React.FC<SriLankaMapProps> = ({ analyzing, targetLocation = '' }) => {
  // Coordinates for major tourist hubs (approximate relative positions on the SVG)
  const locations = useMemo(() => [
    { id: 'colombo', name: 'Colombo', x: 45, y: 190 },
    { id: 'kandy', name: 'Kandy', x: 85, y: 160 },
    { id: 'sigiriya', name: 'Sigiriya', x: 90, y: 120 },
    { id: 'galle', name: 'Galle', x: 60, y: 260 },
    { id: 'ella', name: 'Ella', x: 110, y: 190 },
    { id: 'trincomalee', name: 'Trincomalee', x: 140, y: 90 },
    { id: 'jaffna', name: 'Jaffna', x: 70, y: 40 },
    { id: 'anuradhapura', name: 'Anuradhapura', x: 75, y: 100 },
    { id: 'nuwaraeliya', name: 'Nuwara Eliya', x: 95, y: 180 },
  ], []);

  // Define connections for "data lines"
  const connections = [
    ['colombo', 'kandy'],
    ['colombo', 'galle'],
    ['kandy', 'sigiriya'],
    ['kandy', 'ella'],
    ['sigiriya', 'trincomalee'],
    ['sigiriya', 'anuradhapura'],
    ['anuradhapura', 'jaffna'],
    ['kandy', 'nuwaraeliya'],
    ['ella', 'nuwaraeliya'],
  ];

  // Identify active target based on search input
  const activeLoc = locations.find(l => 
    targetLocation.toLowerCase().includes(l.name.toLowerCase()) || 
    targetLocation.toLowerCase().includes(l.id)
  );

  return (
    <div className="relative w-full h-full flex items-center justify-center group select-none">
      <div className="relative w-full max-w-md aspect-[2/3] max-h-full p-4">
        
        <div className="absolute inset-0 bg-[#0a0d17] rounded-[3rem] border border-slate-800 shadow-[0_0_60px_-15px_rgba(34,211,238,0.3)] overflow-hidden">
            <div className="absolute inset-0 opacity-[0.05]" 
                style={{
                    backgroundImage: `linear-gradient(#22d3ee 1px, transparent 1px), linear-gradient(90deg, #22d3ee 1px, transparent 1px)`,
                    backgroundSize: '24px 24px',
                    backgroundPosition: 'center'
                }}>
            </div>
            
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_0%,#0a0d17_85%)] pointer-events-none"></div>

            {analyzing && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl opacity-30 mix-blend-screen z-10">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_#22d3ee] animate-[scan_2.5s_linear_infinite]"></div>
                </div>
            )}
            
            <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end font-mono text-[9px] text-slate-500 z-20 uppercase tracking-[0.2em]">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2.5">
                        <span className={`w-2 h-2 rounded-full ${analyzing ? 'bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-pulse' : 'bg-slate-700'}`}></span>
                        <span className={analyzing ? 'text-cyan-400 font-black' : 'font-bold'}>
                          {analyzing ? (activeLoc ? `LOCKED: ${activeLoc.name}` : 'SECTOR SCANNING...') : 'SYSTEM READY'}
                        </span>
                    </div>
                    {analyzing && <div className="text-[8px] text-cyan-500/40 animate-pulse font-bold">UPLINK SYNCHRONIZED</div>}
                </div>
                <div className="text-right opacity-30 text-[8px] leading-tight font-bold">
                    <div>GRID_ID: SL-009-A</div>
                    <div>FEED: LIVE_SATELLITE</div>
                </div>
            </div>
        </div>
      
        <div className={`absolute inset-0 p-10 transition-all duration-1000 ${analyzing ? 'scale-110' : 'scale-100'}`}>
            <svg viewBox="0 0 200 300" className="w-full h-full">
            <defs>
                <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.6" />
                </linearGradient>
            </defs>

            <path 
                d="M85 15 C100 10, 115 15, 120 25 C130 45, 125 60, 135 80 C150 100, 160 120, 150 140 C160 160, 170 180, 160 210 C150 240, 130 270, 90 290 C60 270, 40 240, 35 200 C30 160, 40 130, 50 100 C60 70, 75 40, 85 15 Z"
                fill="#0f172a"
                stroke={analyzing ? "#22d3ee" : "#334155"}
                strokeWidth="0.75"
                className="transition-all duration-1000 ease-in-out"
                style={{ filter: analyzing ? 'drop-shadow(0 0 12px rgba(34,211,238,0.4))' : 'none' }}
            />

            {connections.map(([startId, endId], idx) => {
                const start = locations.find(l => l.id === startId);
                const end = locations.find(l => l.id === endId);
                if (!start || !end) return null;
                return (
                    <g key={`${startId}-${endId}`}>
                        <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="url(#pathGradient)" strokeWidth="0.5" strokeDasharray="3 3" opacity="0.4" />
                        <circle r="0.8" fill="#22d3ee">
                            <animateMotion dur={`${1.5 + (idx % 2)}s`} repeatCount="indefinite" path={`M${start.x},${start.y} L${end.x},${end.y}`} />
                            <animate attributeName="opacity" values="0;1;0" dur={`${1.5 + (idx % 2)}s`} repeatCount="indefinite" />
                        </circle>
                    </g>
                );
            })}
            </svg>

            {locations.map((loc) => {
                const isActive = activeLoc?.id === loc.id;
                return (
                <div key={loc.id} className="absolute transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center" style={{ left: `${(loc.x / 200) * 100}%`, top: `${(loc.y / 300) * 100}%` }}>
                    {isActive && analyzing && <div className="absolute w-12 h-12 rounded-full border border-cyan-400/50 opacity-0 animate-ping"></div>}
                    <div className={`relative w-2 h-2 rounded-full transition-all duration-700 ${isActive && analyzing ? 'bg-cyan-400 shadow-[0_0_15px_#22d3ee] scale-150' : 'bg-slate-800 border border-slate-700'}`}></div>
                    {isActive && (
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-cyan-950/90 text-cyan-400 text-[8px] font-black px-2.5 py-1 rounded-lg border border-cyan-500/40 backdrop-blur-2xl whitespace-nowrap z-10 animate-fade-in-up tracking-widest">
                            {loc.name.toUpperCase()}
                        </div>
                    )}
                </div>
                );
            })}
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); opacity: 0; }
          20% { opacity: 0.6; }
          80% { opacity: 0.6; }
          100% { transform: translateY(300px); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default SriLankaMap;
