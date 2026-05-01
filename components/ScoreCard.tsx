
import React from 'react';
import { ScoreFactor } from '../types';
import { TrendingUp, TrendingDown, Info, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface ScoreCardProps {
  score: number;
  reasoning: ScoreFactor[];
}

const ScoreCard: React.FC<ScoreCardProps> = ({ score, reasoning = [] }) => {
  // Determine verdict and colors based on score
  let verdict = "GO";
  let verdictIcon = <CheckCircle2 className="w-5 h-5" />;
  let colorClass = 'text-emerald-500 border-emerald-500';
  let bgColorClass = 'bg-emerald-50';
  let badgeClass = 'bg-emerald-500 text-white';

  if (score < 40) {
    verdict = "NO-GO";
    verdictIcon = <XCircle className="w-5 h-5" />;
    colorClass = 'text-rose-500 border-rose-500';
    bgColorClass = 'bg-rose-50';
    badgeClass = 'bg-rose-500 text-white';
  } else if (score < 70) {
    verdict = "CAUTION";
    verdictIcon = <AlertTriangle className="w-5 h-5" />;
    colorClass = 'text-amber-500 border-amber-500';
    bgColorClass = 'bg-amber-50';
    badgeClass = 'bg-amber-500 text-white';
  }

  return (
    <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col md:flex-row gap-8 items-start animate-fade-in-up">
      <div className="flex-shrink-0 flex flex-col items-center bg-slate-50/50 rounded-2xl p-6 md:w-48 border border-slate-100 h-fit">
        <h3 className="text-slate-400 font-black mb-4 uppercase tracking-[0.2em] text-[9px]">Security Rating</h3>
        
        <div className={`relative w-28 h-28 rounded-full border-4 flex items-center justify-center ${colorClass} ${bgColorClass} shadow-inner transition-all duration-700`}>
          <div className="text-center">
            <span className="text-4xl font-black tracking-tighter">{score}</span>
            <span className="block text-[9px] opacity-60 font-black tracking-widest mt-1">POINTS</span>
          </div>
          
          {/* Verdict Badge */}
          <div className={`absolute -bottom-3 px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest shadow-xl ${badgeClass} flex items-center gap-1.5 animate-bounce-subtle`}>
            {verdictIcon}
            {verdict}
          </div>
        </div>
        
        <div className="mt-6 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
           Experience Index
        </div>
      </div>

      <div className="flex-grow">
        <div className="flex items-center justify-between mb-5">
            <h4 className="text-lg font-black text-slate-800 flex items-center gap-2 tracking-tight">
                <Info className="w-5 h-5 text-indigo-500" />
                Intelligence Breakdown
            </h4>
            <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[9px] font-black text-slate-400 tracking-widest uppercase">Live Vector Data</span>
            </div>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          {reasoning && reasoning.length > 0 ? (
            reasoning.map((factor, idx) => (
              <div key={idx} className="group flex flex-col items-start gap-3 p-5 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all hover:border-indigo-100 min-h-[140px]">
                <div className="flex items-start justify-between w-full">
                  <div className={`p-2.5 rounded-xl ${factor.impact > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'} transition-colors group-hover:bg-white`}>
                    {factor.impact > 0 ? (
                        <TrendingUp className="w-4 h-4" />
                    ) : (
                        <TrendingDown className="w-4 h-4" />
                    )}
                  </div>
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-md flex-shrink-0 ${factor.impact > 0 ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'} shadow-sm`}>
                    {factor.impact > 0 ? '+' : ''}{factor.impact}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-2">
                     <span className="font-black text-slate-700 text-sm tracking-tight leading-tight block">{factor.factor}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{factor.description}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-xs text-slate-400 italic col-span-2 p-4 border border-dashed border-slate-200 rounded-xl text-center">
              Awaiting detailed vector breakdown...
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        .animate-bounce-subtle {
          animation: bounce-subtle 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default ScoreCard;
