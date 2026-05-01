
import React from 'react';
import { WeatherData, FloodData } from '../types';
import { CloudRain, Sun, Wind, ThermometerSun, Umbrella, Waves, Droplets, AlertCircle } from 'lucide-react';

interface WeatherCardProps {
  weather: WeatherData;
  flood?: FloodData;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ weather, flood }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-slate-500 font-medium uppercase tracking-wide text-sm flex items-center gap-2">
            <Sun className="w-4 h-4" /> Hyperlocal Conditions
        </h3>
        <span className="text-[10px] font-bold text-sky-500 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">REAL-TIME</span>
      </div>
      
      <div className="flex items-center gap-4 mb-6">
         <div className="bg-sky-50 p-3 rounded-full text-sky-500">
            <CloudRain className="w-8 h-8" />
         </div>
         <div>
            <div className="text-3xl font-bold text-slate-800">{weather.temperature}°C</div>
            <div className="text-sm text-slate-500 font-medium">{weather.condition}</div>
         </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
         <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Umbrella className="w-3 h-3" /> Rain
            </div>
            <div className="text-lg font-semibold text-slate-700">{weather.rainChance}%</div>
         </div>
         <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Wind className="w-3 h-3" /> Wind
            </div>
            <div className="text-lg font-semibold text-slate-700">{weather.windSpeed}</div>
         </div>
      </div>

      {/* Rivernet.lk Integration Section */}
      {flood && (
        <div className={`mt-auto p-4 rounded-xl border-2 ${
            flood.status === 'Normal' ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-200 animate-pulse'
        }`}>
            <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1">
                    <Waves className="w-3 h-3" /> River Monitoring
                </h4>
                <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    flood.status === 'Normal' ? 'bg-emerald-200 text-emerald-800' : 'bg-red-200 text-red-800'
                }`}>
                    {flood.status}
                </div>
            </div>
            
            <div className="flex items-end justify-between">
                <div>
                    <div className="text-sm font-bold text-slate-700">{flood.basinName} Basin</div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <Droplets className="w-2.5 h-2.5" /> Water: {flood.waterLevel}
                    </div>
                </div>
                <div className="text-right">
                    <div className={`text-xs font-bold ${flood.trend === 'Rising' ? 'text-red-500' : 'text-emerald-600'}`}>
                        {flood.trend === 'Rising' ? '↑ Rising' : '↓ Falling'}
                    </div>
                    <div className="text-[8px] text-slate-400">via Rivernet.lk</div>
                </div>
            </div>
            {flood.status !== 'Normal' && (
                <div className="mt-2 flex items-start gap-1.5 text-[10px] text-red-600 font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    Flood advisory in effect for downstream areas.
                </div>
            )}
        </div>
      )}
      
      {!flood && (
        <p className="mt-auto text-xs text-slate-500 leading-relaxed border-t pt-3 border-slate-100">
            {weather.description}
        </p>
      )}
    </div>
  );
};

export default WeatherCard;
