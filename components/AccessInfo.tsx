import React from 'react';
import { AccessData } from '../types';
import { Car, Clock, MapPin, StickyNote } from 'lucide-react';

interface AccessInfoProps {
  access: AccessData;
}

const AccessInfo: React.FC<AccessInfoProps> = ({ access }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-full">
      <h3 className="text-slate-500 font-medium uppercase tracking-wide text-sm mb-4 flex items-center gap-2">
        <MapPin className="w-4 h-4" /> Access & Logistics
      </h3>
      
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-slate-50 pb-3 last:border-0 last:pb-0">
            <div className="flex items-center gap-3">
                <div className="bg-slate-100 p-2 rounded-full text-slate-600">
                    <Car className="w-4 h-4" />
                </div>
                <span className="text-slate-600 font-medium text-sm">Parking</span>
            </div>
            <span className={`font-semibold text-sm px-3 py-1 rounded-full ${
                access.parkingLikelihood === 'High' ? 'bg-green-100 text-green-700' : 
                access.parkingLikelihood === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
            }`}>
                {access.parkingLikelihood} Chance
            </span>
        </div>

        <div className="flex justify-between items-center border-b border-slate-50 pb-3 last:border-0 last:pb-0">
            <div className="flex items-center gap-3">
                <div className="bg-slate-100 p-2 rounded-full text-slate-600">
                    <Clock className="w-4 h-4" />
                </div>
                <span className="text-slate-600 font-medium text-sm">Est. Queue</span>
            </div>
            <span className="font-semibold text-slate-800 text-sm">
                {access.queueTime}
            </span>
        </div>

        <div className="flex justify-between items-center border-b border-slate-50 pb-3 last:border-0 last:pb-0">
            <div className="flex items-center gap-3">
                <div className="bg-slate-100 p-2 rounded-full text-slate-600">
                    <MapPin className="w-4 h-4" />
                </div>
                <span className="text-slate-600 font-medium text-sm">Travel Time</span>
            </div>
            <span className="font-semibold text-slate-800 text-sm">
                {access.travelTime}
            </span>
        </div>
      </div>

      <div className="mt-5 p-3 bg-indigo-50 rounded-lg border border-indigo-100 flex gap-3 items-start">
        <StickyNote className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
        <p className="text-xs text-indigo-800 font-medium leading-relaxed">
            {access.notes}
        </p>
      </div>
    </div>
  );
};

export default AccessInfo;