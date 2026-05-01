
import React, { useState, useEffect } from 'react';
import { ShieldAlert, Phone, Ambulance, Siren, Info, X, MapPin, Loader2, Navigation, ArrowLeft, Search, Locate } from 'lucide-react';
import { findPoliceStations } from '../services/geminiService';

interface SOSHubProps {
  isOpen: boolean;
  onClose: () => void;
  location: string;
}

const SOSHub: React.FC<SOSHubProps> = ({ isOpen, onClose, location }) => {
  const [view, setView] = useState<'contacts' | 'searching' | 'results'>('contacts');
  const [policeResults, setPoliceResults] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState(location || '');
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (location && view === 'contacts') {
      setSearchQuery(location);
    }
  }, [location, isOpen]);

  if (!isOpen) return null;

  const contacts = [
    { name: 'Emergency Services', number: '119', icon: <Siren className="w-5 h-5" />, color: 'bg-rose-500' },
    { name: 'Ambulance', number: '1990', icon: <Ambulance className="w-5 h-5" />, color: 'bg-emerald-500' },
    { name: 'Tourist Police', number: '1938', icon: <ShieldAlert className="w-5 h-5" />, color: 'bg-indigo-500' },
    { name: 'Hotline for Tourists', number: '1912', icon: <Info className="w-5 h-5" />, color: 'bg-sky-500' },
  ];

  const handleUseMyLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setSearchQuery(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          setIsLocating(false);
          // Automatically trigger search
          performSearch(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setIsLocating(false);
          alert("Could not access your GPS location.");
        }
      );
    } else {
      setIsLocating(false);
      alert("Geolocation is not supported by your browser.");
    }
  };

  const performSearch = async (query: string) => {
    if (!query.trim()) return;
    setView('searching');
    try {
        const results = await findPoliceStations(query);
        setPoliceResults(results);
        setView('results');
    } catch (error) {
        console.error(error);
        setView('contacts');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  const getMapLink = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl relative border-4 border-rose-500 flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="p-8 bg-rose-500 text-white flex justify-between items-start shrink-0">
           <div>
             <div className="flex items-center gap-3 mb-2">
                {view !== 'contacts' && (
                    <button onClick={() => setView('contacts')} className="p-1.5 hover:bg-rose-600 rounded-full transition-all">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                )}
                <h2 className="text-3xl font-black tracking-tighter uppercase leading-none">SOS Hub</h2>
             </div>
             <p className="text-rose-100 text-[10px] font-black uppercase tracking-widest pl-0.5">Emergency Directives & Response</p>
           </div>
           <button onClick={onClose} className="p-2 hover:bg-rose-600 rounded-full transition-all">
             <X className="w-6 h-6" />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
            {view === 'contacts' && (
                <div className="space-y-6 animate-fade-in">
                    <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 flex items-start gap-4">
                       <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0" />
                       <p className="text-sm font-bold text-rose-800 leading-snug">
                         Prioritize local authorities. Search any area to find the nearest physical police stations.
                       </p>
                    </div>

                    {/* Manual Search Section */}
                    <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Police Station Radar</h3>
                            <button 
                                onClick={handleUseMyLocation}
                                disabled={isLocating}
                                className="flex items-center gap-1.5 text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-800 transition-colors"
                            >
                                {isLocating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Locate className="w-3 h-3" />}
                                Use GPS
                            </button>
                        </div>
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <input 
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Type city or specific area..."
                                className="w-full bg-white border-2 border-slate-100 rounded-2xl pl-12 pr-24 py-4 text-sm font-bold text-slate-800 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all"
                            />
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                            <button 
                                type="submit"
                                disabled={!searchQuery.trim()}
                                className="absolute right-2 top-2 bottom-2 bg-rose-500 hover:bg-rose-600 text-white px-5 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all shadow-lg shadow-rose-200 disabled:opacity-50"
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Global Hotlines</h3>
                        {contacts.map((contact, idx) => (
                            <a 
                              key={idx}
                              href={`tel:${contact.number}`}
                              className="flex items-center justify-between p-5 rounded-[2rem] border border-slate-100 hover:border-rose-200 hover:shadow-xl transition-all group bg-white"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`${contact.color} p-3 rounded-2xl text-white shadow-lg group-hover:scale-110 transition-transform`}>
                                        {contact.icon}
                                    </div>
                                    <div>
                                        <h4 className="font-black text-slate-800 tracking-tight">{contact.name}</h4>
                                        <span className="text-lg font-black text-slate-400 group-hover:text-rose-500 transition-colors">{contact.number}</span>
                                    </div>
                                </div>
                                <div className="bg-slate-50 p-3 rounded-full shadow-sm text-slate-300 group-hover:text-rose-500">
                                    <Phone className="w-5 h-5" />
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {view === 'searching' && (
                <div className="py-20 flex flex-col items-center justify-center gap-6 animate-pulse">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full border-4 border-rose-100 border-t-rose-500 animate-spin"></div>
                        <Search className="absolute inset-0 m-auto w-8 h-8 text-rose-500" />
                    </div>
                    <div className="text-center">
                        <h3 className="text-xl font-black text-slate-800 tracking-tighter uppercase mb-1">Scanning Sector</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Identifying local responders in "{searchQuery}"</p>
                    </div>
                </div>
            )}

            {view === 'results' && (
                <div className="space-y-6 animate-fade-in">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-6">
                        <div className="flex items-center gap-3 mb-3">
                             <Search className="w-4 h-4 text-rose-500" />
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Search Sector: <span className="text-slate-900">{searchQuery}</span></span>
                        </div>
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <input 
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none"
                                placeholder="Change area..."
                            />
                            <button type="submit" className="absolute right-2 top-2 bottom-2 bg-slate-900 text-white px-3 rounded-lg text-[8px] font-black uppercase">Update</button>
                        </form>
                    </div>

                    <div className="space-y-4">
                        {policeResults.length > 0 ? policeResults.map((station, idx) => (
                            <div key={idx} className="p-5 rounded-[2rem] bg-white border border-slate-100 hover:border-rose-200 transition-all group shadow-sm">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h4 className="font-black text-slate-900 tracking-tight text-lg leading-tight">{station.name}</h4>
                                        <p className="text-[10px] text-rose-500 font-black uppercase tracking-widest mt-1">{station.distance}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {station.phone && (
                                            <a 
                                                href={`tel:${station.phone}`}
                                                className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 hover:bg-emerald-100 shadow-sm border border-emerald-100 transition-all"
                                                title="Call Station"
                                            >
                                                <Phone className="w-4 h-4" />
                                            </a>
                                        )}
                                        <a 
                                            href={getMapLink(station.address)} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-rose-600 shadow-sm border border-slate-100 hover:shadow-md transition-all"
                                            title="Open Navigation"
                                        >
                                            <Navigation className="w-4 h-4" />
                                        </a>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <MapPin className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                                    <p className="text-xs text-slate-500 font-medium leading-relaxed">{station.address}</p>
                                </div>
                            </div>
                        )) : (
                            <div className="text-center py-10 opacity-60">
                                <ShieldAlert className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                                <p className="text-xs font-bold">No verified stations found. Contact 119 for immediate dispatch.</p>
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={() => setView('contacts')}
                        className="w-full py-5 rounded-[2rem] border-2 border-slate-100 text-slate-400 font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-50 transition-all"
                    >
                        Back to SOS Dashboard
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default SOSHub;
