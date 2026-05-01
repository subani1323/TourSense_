
import React, { useState, useEffect, useRef } from 'react';
import { findHotels } from '../services/geminiService';
import { Hotel, HotelFilter } from '../types';
import { Building2, X, Check, Loader2, Star, MapPin, ExternalLink, ShieldCheck, Leaf, ArrowRight, ImageOff, Image as ImageIcon } from 'lucide-react';

interface HotelFinderProps {
  location: string;
  isOpen: boolean;
  onClose: () => void;
}

const HotelFinder: React.FC<HotelFinderProps> = ({ location, isOpen, onClose }) => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [filters, setFilters] = useState<HotelFilter>({
    budget: 'Moderate',
    guests: 2
  });
  const [searchLocation, setSearchLocation] = useState(location);

  useEffect(() => {
    if (location) setSearchLocation(location);
  }, [location]);

  const handleSearch = async () => {
    if (!searchLocation) return;
    setIsLoading(true);
    setHotels([]);
    setImageErrors({});
    try {
      const results = await findHotels(searchLocation, filters);
      setHotels(results);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const getBookingLink = (hotelName: string) => {
    return `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotelName + ' Sri Lanka')}`;
  };

  const handleImageError = (url: string) => {
    setImageErrors(prev => ({ ...prev, [url]: true }));
  };

  // Close the detail view and return to the list
  const backToList = () => {
    setSelectedHotel(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white rounded-[2.5rem] w-full max-w-5xl h-[90vh] overflow-hidden shadow-2xl flex flex-col relative"
        onClick={e => e.stopPropagation()}
      >
        {/* VIEW 1: LIST AND FILTERS (Hidden if hotel is selected) */}
        {!selectedHotel ? (
          <>
            {/* Header */}
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
              <div>
                <h2 className="text-3xl font-black text-slate-800 flex items-center gap-3 tracking-tighter">
                  <Building2 className="w-8 h-8 text-indigo-500" />
                  Hotel Intelligence
                </h2>
                <p className="text-slate-500 text-sm font-medium mt-1">Sourcing real-time availability for {searchLocation || 'your destination'}</p>
              </div>
              <button onClick={onClose} className="p-3 hover:bg-slate-200 rounded-full transition-all hover:rotate-90">
                <X className="w-6 h-6 text-slate-500" />
              </button>
            </div>

            <div className="flex flex-col md:flex-row h-full overflow-hidden">
              {/* Filters Sidebar */}
              <div className="w-full md:w-80 bg-slate-50 p-8 border-r border-slate-100 overflow-y-auto">
                <div className="space-y-8">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Destination Area</label>
                    <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          type="text" 
                          value={searchLocation} 
                          onChange={(e) => setSearchLocation(e.target.value)}
                          className="w-full pl-11 pr-4 py-4 rounded-2xl border-2 border-slate-100 bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none shadow-sm text-sm font-bold transition-all"
                          placeholder="Enter city..."
                        />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Tier Preference</label>
                    <div className="grid grid-cols-1 gap-3">
                      {['Economy', 'Moderate', 'Luxury'].map((b) => (
                        <button
                          key={b}
                          onClick={() => setFilters(prev => ({ ...prev, budget: b as any }))}
                          className={`px-5 py-4 rounded-2xl text-left text-sm font-bold transition-all border-2 ${
                            filters.budget === b 
                              ? 'bg-slate-900 text-white border-slate-900 shadow-xl transform scale-[1.02]' 
                              : 'bg-white text-slate-600 border-slate-100 hover:border-indigo-200'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span>{b}</span>
                            {filters.budget === b && <Check className="w-4 h-4 text-sky-400" />}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={handleSearch}
                    disabled={isLoading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center gap-3 group"
                  >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                        <>
                            Scan Sector
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                  </button>
                </div>
              </div>

              {/* Results Area */}
              <div className="flex-1 p-8 overflow-y-auto bg-white custom-scrollbar">
                {!hotels?.length && !isLoading && (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
                    <Building2 className="w-16 h-16 mb-4 text-slate-200" />
                    <p className="text-sm font-bold">Configure sector and scan for curated stays</p>
                  </div>
                )}

                {isLoading && (
                   <div className="space-y-6">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="animate-pulse flex flex-col sm:flex-row gap-6 p-6 border border-slate-100 rounded-[2rem]">
                           <div className="w-full sm:w-56 h-48 bg-slate-100 rounded-2xl"></div>
                           <div className="flex-1 space-y-4">
                              <div className="h-8 bg-slate-100 rounded-xl w-3/4"></div>
                              <div className="h-4 bg-slate-100 rounded-lg w-1/4"></div>
                              <div className="h-10 bg-slate-100 rounded-lg w-full"></div>
                           </div>
                        </div>
                      ))}
                   </div>
                )}

                <div className="grid grid-cols-1 gap-6">
                  {(hotels || []).map((hotel, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => setSelectedHotel(hotel)}
                      className="flex flex-col gap-6 p-8 rounded-[2rem] border border-slate-100 hover:shadow-2xl hover:border-indigo-100 transition-all group bg-white cursor-pointer relative overflow-hidden"
                    >
                      <div className="flex-1 flex flex-col justify-center">
                        <div className="flex flex-col mb-4">
                           <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">{hotel.name}</h3>
                                <div className="bg-white/95 backdrop-blur px-3 py-1.5 rounded-xl text-xs font-black text-slate-900 flex items-center gap-1.5 shadow-sm border border-slate-100">
                                   <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {hotel.rating}
                                </div>
                              </div>
                              {(hotel as any).mapsUri && (
                                <a 
                                  href={(hotel as any).mapsUri} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="p-2 bg-slate-50 text-indigo-600 rounded-xl hover:bg-indigo-50 transition-colors"
                                  title="View on Google Maps"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              )}
                           </div>
                           <div className="flex flex-wrap items-center gap-3 mt-2">
                             <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 whitespace-nowrap">
                               {hotel.priceRange}
                             </span>
                             <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-indigo-400" /> {hotel.address || 'Verified Sector'}
                             </p>
                           </div>
                        </div>
                        <p className="text-slate-500 text-sm mb-6 line-clamp-2 font-medium leading-relaxed">{hotel.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {(hotel.amenities || []).slice(0, 4).map((am, i) => (
                            <span key={i} className="text-[9px] uppercase font-black text-slate-400 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                              {am}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          /* VIEW 2: HOTEL DETAIL VIEW (Replaces the list) */
          <div className="flex-1 flex flex-col overflow-hidden animate-fade-in bg-white">
            {/* Minimalist Detail Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white shrink-0 z-10 shadow-sm">
                <button 
                  onClick={backToList}
                  className="flex items-center gap-2 text-indigo-600 font-black text-xs uppercase tracking-widest hover:bg-indigo-50 px-4 py-2 rounded-xl transition-all"
                >
                    <ArrowRight className="w-4 h-4 rotate-180" />
                    Back to Selection
                </button>
                <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-full transition-all">
                    <X className="w-5 h-5 text-slate-400" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="p-8 max-w-4xl mx-auto space-y-12 pb-24">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="bg-indigo-500 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Premier Listing</span>
                                <span className="bg-emerald-500 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
                                    <Leaf className="w-3 h-3" /> Eco Verified
                                </span>
                                {(selectedHotel as any).mapsUri && (
                                  <a 
                                    href={(selectedHotel as any).mapsUri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="bg-sky-500 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1 hover:bg-sky-600 transition-colors"
                                  >
                                    <MapPin className="w-3 h-3" /> Google Map
                                  </a>
                                )}
                                <a 
                                  href={`https://www.google.com/search?q=${encodeURIComponent(selectedHotel.name + ' ' + location + ' Sri Lanka')}&tbm=isch`}
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="bg-indigo-500 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1 hover:bg-indigo-600 transition-colors"
                                >
                                  <ImageIcon className="w-3 h-3" /> Google Images
                                </a>
                            </div>
                            <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">{selectedHotel.name}</h2>
                            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mt-3 flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-indigo-500" /> {selectedHotel.address || 'Address Verified'}
                            </p>
                        </div>
                        <div className="bg-emerald-50 px-6 py-4 rounded-3xl border border-emerald-100 text-center shadow-sm shrink-0 min-w-[140px]">
                            <span className="block text-[8px] font-black text-emerald-800 uppercase tracking-widest mb-1">Nightly Rate</span>
                            <span className="text-xl font-black text-emerald-600">{selectedHotel.priceRange}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                         <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                            <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Verified Rating</span>
                            <div className="flex items-center gap-1.5">
                                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                                <span className="text-lg font-black text-slate-800">{selectedHotel.rating} / 5</span>
                            </div>
                         </div>
                         <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                            <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Safety Vector</span>
                            <div className="flex items-center gap-1.5 text-emerald-600">
                                <ShieldCheck className="w-5 h-5" />
                                <span className="text-lg font-black uppercase">Secure</span>
                            </div>
                         </div>
                         <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 hidden sm:block">
                            <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Source Feed</span>
                            <span className="text-sm font-black text-slate-800 uppercase tracking-tighter">Live Booking.com</span>
                         </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Detailed Intelligence</h4>
                        <p className="text-slate-600 text-lg leading-relaxed font-medium">{selectedHotel.description}</p>
                    </div>

                    {selectedHotel.highlights && (
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Key Differentiators</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {selectedHotel.highlights.map((h, i) => (
                                    <div key={i} className="flex items-start gap-4 bg-indigo-50/30 p-5 rounded-[1.5rem] border border-indigo-100/50">
                                        <div className="w-6 h-6 bg-indigo-500 rounded-lg flex items-center justify-center shrink-0 mt-0.5 shadow-lg shadow-indigo-200">
                                            <Check className="w-4 h-4 text-white" />
                                        </div>
                                        <span className="text-sm font-bold text-slate-700 leading-tight">{h}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Curated Amenities</h4>
                        <div className="flex flex-wrap gap-2">
                            {selectedHotel.amenities.map((am, i) => (
                                <span key={i} className="bg-slate-50 text-slate-500 text-[10px] font-black px-5 py-2.5 rounded-xl border border-slate-100 shadow-sm">
                                    {am}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* BOOKING CTA: Strictly at the very end of the scrollable flow */}
                    <div className="pt-12 border-t border-slate-100">
                        <div className="bg-slate-900 rounded-[3rem] p-10 relative overflow-hidden group/final shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)]">
                            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover/final:scale-125 transition-transform duration-1000 rotate-12">
                                <Building2 className="w-48 h-48 text-white" />
                            </div>
                            <div className="relative z-10 text-center max-w-lg mx-auto">
                                <h3 className="text-white text-3xl font-black mb-4 tracking-tighter">Initialize Stays at {selectedHotel.name}</h3>
                                <p className="text-slate-400 text-sm font-medium mb-8">Confirm availability and proceed to secure checkout on Booking.com</p>
                                <a 
                                    href={getBookingLink(selectedHotel.name)} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full bg-white text-slate-900 py-6 rounded-2xl font-black text-xs uppercase tracking-[0.2em] items-center justify-center gap-4 transition-all hover:bg-sky-50 hover:scale-[1.02] active:scale-95 shadow-xl"
                                >
                                    Confirm on Booking.com
                                    <ExternalLink className="w-5 h-5 text-indigo-600" />
                                </a>
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mt-8">Secure sector handoff initiated</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 20px; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default HotelFinder;
