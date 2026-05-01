
import React from 'react';
import { Alternative } from '../types';
import { ArrowRight, Map, Zap } from 'lucide-react';

interface AlternativesProps {
  alternatives: Alternative[];
  onSelect: (name: string) => void;
}

const Alternatives: React.FC<AlternativesProps> = ({ alternatives = [], onSelect }) => {
  if (!alternatives || alternatives.length === 0) return null;

  return (
    <div className="bg-[#0b1121] rounded-[2rem] p-6 shadow-2xl border border-white/5 text-white h-full">
      <h3 className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] mb-6 flex items-center gap-2.5">
        <Map className="w-4 h-4 text-sky-400" /> 
        Better Alternatives Right Now
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {alternatives.map((alt, idx) => (
            <div 
                key={idx} 
                onClick={() => onSelect(alt.name)}
                className="group cursor-pointer bg-[#1e293b]/40 hover:bg-indigo-500/10 border border-white/5 hover:border-indigo-500/30 p-5 rounded-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
                <div>
                    <div className="flex justify-between items-start mb-3">
                        <h4 className="font-black text-lg text-white group-hover:text-sky-400 transition-colors tracking-tight">{alt.name}</h4>
                        <span className="bg-emerald-500/20 text-emerald-400 text-[9px] font-black px-2 py-1 rounded-md border border-emerald-500/20 uppercase tracking-widest">Score: {alt.score}</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed mb-4 font-medium">
                        {alt.reason}
                    </p>
                </div>
                
                <div className="flex items-center text-[10px] text-sky-400 font-black uppercase tracking-widest group-hover:gap-3 gap-2 transition-all">
                    Analyze this spot 
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
            </div>
        ))}
      </div>
      
      <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-2 opacity-30">
        <Zap className="w-3 h-3 text-sky-400" />
        <span className="text-[8px] font-black uppercase tracking-widest">Calculated via live sector delta comparison</span>
      </div>
    </div>
  );
};

export default Alternatives;
