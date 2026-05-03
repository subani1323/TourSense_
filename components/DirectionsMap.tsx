
import React, { useState, useEffect } from 'react';
import { X, Navigation, MapPin, Locate, ArrowRightLeft, ChevronUp, ChevronDown, Edit2 } from 'lucide-react';

interface DirectionsMapProps {
  onClose: () => void;
  initialDestination?: string;
}

const DirectionsMap: React.FC<DirectionsMapProps> = ({ onClose, initialDestination = '' }) => {
  const [origin, setOrigin] = useState('Current Location');
  const [destination, setDestination] = useState(initialDestination);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [iframeUrl, setIframeUrl] = useState('');
  const [permissionState, setPermissionState] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    // Attempt to get location on mount
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setPermissionState('granted');
        },
        (error) => {
          console.error("Geolocation error:", error);
          setPermissionState('denied');
          setOrigin(''); // Clear "Current Location" if we can't get it
        }
      );
    } else {
      setPermissionState('denied');
      setOrigin('');
    }
  }, []);

  // Update URL whenever inputs or location changes
  useEffect(() => {
    const buildUrl = () => {
      const baseUrl = "https://www.google.com/maps";
      
      // 1. Directions Mode
      if (destination) {
        let saddr = origin;
        // If origin is "Current Location" and we have coords, use them
        if (origin === 'Current Location' && userLocation) {
          saddr = `${userLocation.lat},${userLocation.lng}`;
        }
        
        // If origin is empty, just search the destination (Place mode)
        if (!saddr.trim()) {
           return `${baseUrl}?q=${encodeURIComponent(destination)}&output=embed`;
        }

        return `${baseUrl}?saddr=${encodeURIComponent(saddr)}&daddr=${encodeURIComponent(destination)}&output=embed`;
      }
      
      // 2. Just User Location Mode
      if (userLocation) {
        return `${baseUrl}?q=${userLocation.lat},${userLocation.lng}&z=14&output=embed`;
      }

      // 3. Fallback (Default View)
      return `${baseUrl}?q=Sri+Lanka&z=8&output=embed`;
    };

    setIframeUrl(buildUrl());
  }, [origin, destination, userLocation]);

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const useCurrentLocation = () => {
    if (permissionState === 'denied') {
        alert("Location access was denied. Please enable it in your browser settings.");
        return;
    }
    setOrigin('Current Location');
  };

  return (
    <div className="relative w-full h-full bg-slate-100 flex flex-col">
      {/* Floating Control Panel */}
      <div
        className={`absolute top-4 right-4 z-20 flex flex-col gap-2 transition-all duration-300 ${
          isExpanded ? 'w-[min(100%-2rem,28rem)] max-w-md' : 'items-end'
        }`}
      >
        {isExpanded ? (
          <div className="bg-white/95 backdrop-blur-md p-5 rounded-[2rem] shadow-2xl border border-slate-200 animate-fade-in-up w-full">
              <div className="flex justify-between items-center mb-5">
                  <h3 className="text-sm font-black text-slate-800 flex items-center gap-2 uppercase tracking-tighter">
                      <Navigation className="w-4 h-4 text-indigo-600" />
                      Route Intelligence
                  </h3>
                  <div className="flex items-center gap-1">
                    <button 
                        onClick={() => setIsExpanded(false)} 
                        className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
                        title="Minimize"
                    >
                        <ChevronUp className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={onClose} 
                        className="p-1.5 hover:bg-red-50 rounded-full text-slate-400 hover:text-red-500 transition-colors"
                        title="Close"
                    >
                        <X className="w-4 h-4" />
                    </button>
                  </div>
              </div>

              <div className="flex flex-col gap-4">
                  <div className="relative flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 border border-indigo-100">
                          <Locate className="w-4 h-4 text-indigo-600" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-0.5 ml-1">Origin</label>
                        <input 
                            type="text"
                            value={origin}
                            onChange={(e) => setOrigin(e.target.value)}
                            placeholder="Start point..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                      </div>
                      {origin !== 'Current Location' && (
                           <button 
                              onClick={useCurrentLocation}
                              className="absolute right-2 bottom-2 text-[8px] font-black text-indigo-600 hover:text-indigo-800 bg-indigo-100 px-2 py-1 rounded-md border border-indigo-200 uppercase tracking-tighter"
                           >
                              GPS
                           </button>
                      )}
                  </div>

                  <div className="flex justify-center -my-3 relative z-10">
                      <button 
                          onClick={handleSwap}
                          className="p-1.5 bg-white border border-slate-200 rounded-full shadow-lg hover:bg-slate-50 text-slate-400 hover:text-indigo-500 transition-all hover:scale-110"
                      >
                          <ArrowRightLeft className="w-3 h-3 rotate-90" />
                      </button>
                  </div>

                  <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center shrink-0 border border-rose-100">
                          <MapPin className="w-4 h-4 text-rose-500" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-0.5 ml-1">Destination</label>
                        <input 
                            type="text"
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                            placeholder="Target destination..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-rose-500 outline-none transition-all"
                        />
                      </div>
                  </div>
              </div>
          </div>
        ) : (
          <button 
            onClick={() => setIsExpanded(true)}
            className="group bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-full shadow-2xl border border-white/10 flex items-center gap-3 hover:bg-slate-800 transition-all animate-fade-in"
          >
            <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-white">
                <Navigation className="w-3 h-3" />
            </div>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">Edit Route</span>
            <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
          </button>
        )}
      </div>

      {/* Map Iframe */}
      <div className="flex-1 w-full h-full overflow-hidden relative bg-slate-200">
        {!iframeUrl ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-4 bg-slate-50">
                <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin"></div>
                <div className="text-[10px] font-black uppercase tracking-[0.3em]">Mapping Sector...</div>
            </div>
        ) : (
            <iframe
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                src={iframeUrl}
                className="w-full h-full"
            ></iframe>
        )}
      </div>
    </div>
  );
};

export default DirectionsMap;
