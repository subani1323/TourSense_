
import React from 'react';
import { ItineraryStop } from '../types';
import { Clock, MapPin, Lightbulb, Footprints } from 'lucide-react';

interface ItineraryFlowProps {
  itinerary: ItineraryStop[];
}

const ItineraryFlow: React.FC<ItineraryFlowProps> = ({ itinerary }) => {
  if (!itinerary || itinerary.length === 0) return null;

  return (
    <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-slate-100 animate-fade-in-up">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-2">
          <Footprints className="w-4 h-4 text-indigo-500" />
          Sense-Flow Dynamic Itinerary
        </h3>
        <span className="text-[9px] font-black bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full border border-indigo-100 uppercase">Real-time Optimized</span>
      </div>

      <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-indigo-500 before:via-sky-400 before:to-slate-100">
        {itinerary.map((stop, index) => (
          <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
            {/* Dot */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white shadow bg-indigo-500 text-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-transform group-hover:scale-110">
              <Clock className="w-4 h-4" />
            </div>
            
            {/* Card */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-6 rounded-3xl bg-slate-50 border border-slate-100 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-100/50 px-2 py-0.5 rounded-lg">{stop.time}</span>
              </div>
              <h4 className="text-lg font-black text-slate-800 tracking-tight flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-rose-500" />
                {stop.location}
              </h4>
              <p className="text-sm text-slate-600 font-medium mb-4 leading-relaxed">{stop.activity}</p>
              <div className="bg-white p-3 rounded-xl border border-indigo-100 flex items-start gap-3">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-[11px] text-slate-500 font-bold italic">PRO TIP: {stop.tip}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ItineraryFlow;
