
import React, { useState, useRef, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import ScoreCard from './components/ScoreCard';
import CrowdChart from './components/CrowdChart';
import WeatherCard from './components/WeatherCard';
import HazardPanel from './components/HazardPanel';
import AccessInfo from './components/AccessInfo';
import Alternatives from './components/Alternatives';
import SriLankaMap from './components/SriLankaMap';
import ChatSidePanel from './components/ChatSidePanel';
import FloatingReviewPanel from './components/FloatingReviewPanel';
import FuturisticBackground from './components/FuturisticBackground';
import HotelFinder from './components/HotelFinder';
import DirectionsMap from './components/DirectionsMap';
import ItineraryFlow from './components/ItineraryFlow';
import SOSHub from './components/SOSHub';
import { Toaster, toast } from 'sonner';
import { analyzeLocation, generateSpeech } from './services/geminiService';
import { TourSenseData } from './types';
import { Sparkles, Bot, Map as MapIcon, BedDouble, RefreshCcw, Info, Waves, ExternalLink, AlertCircle, Calendar, Loader2, LifeBuoy, Volume2, VolumeX } from 'lucide-react';

// Implementation of base64 decoding for raw PCM audio data
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Implementation of raw PCM audio decoding into AudioBuffer for Web Audio API
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const App: React.FC = () => {
  const [data, setData] = useState<TourSenseData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!data || loading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [data, loading]);

  const [error, setError] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isHotelModalOpen, setIsHotelModalOpen] = useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = async (term: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSearchTerm(term);
    setLoading(true);
    setError(null);
    stopAudio();
    
    try {
      const result = await analyzeLocation(term);
      setData(result);
    } catch (err: any) {
      if (err.message === "INVALID") {
        toast.error("Invalid destination. Please specify a real location in Sri Lanka.", {
          duration: 5000,
          position: 'top-center',
        });
      } else {
        setError(err.message || "Analysis failed. Sector unreachable.");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const stopAudio = () => {
    if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        audioSourceRef.current = null;
    }
    setIsReading(false);
  };

  const handleReadBriefing = async () => {
    if (isReading) {
        stopAudio();
        return;
    }
    if (!data) return;

    setIsReading(true);
    const briefing = `Tourist advisory for ${data.locationName}. Experience score is ${data.experienceScore}. Current crowd level is ${data.crowdLevel.current}. Weather is ${data.weather.condition} at ${data.weather.temperature} degrees. Travel tip: ${data.access.notes}.`;
    
    try {
      const base64Audio = await generateSpeech(briefing);
      if (base64Audio) {
          // Initialize AudioContext if not already created
          if (!audioContextRef.current) {
              audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          }
          const ctx = audioContextRef.current;
          
          // Decode raw PCM from Gemini TTS
          const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
          
          const source = ctx.createBufferSource();
          source.buffer = audioBuffer;
          source.connect(ctx.destination);
          audioSourceRef.current = source;
          
          source.onended = () => {
              setIsReading(false);
              audioSourceRef.current = null;
          };
          
          source.start();
      } else {
          setIsReading(false);
      }
    } catch (error) {
      console.error("Audio playback error:", error);
      setIsReading(false);
    }
  };

  const todayStr = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });

  return (
    <div className={`font-sans text-slate-900 relative selection:bg-sky-100 selection:text-sky-900 ${!data && !loading ? 'h-[100dvh] overflow-hidden no-scrollbar' : 'min-h-screen pb-12'}`}>
      <Toaster position="top-right" richColors closeButton />
      
      {!data && <FuturisticBackground state={loading ? 'scanning' : 'idle'} />}

      {/* Floating Centered Navbar */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-auto max-w-[95%] sm:max-w-[90%]">
        <div className="bg-white/90 backdrop-blur-xl border border-white/40 shadow-2xl rounded-full px-4 py-2 flex items-center gap-2 sm:gap-4 transition-all duration-500 ring-1 ring-slate-900/5">
            <div 
              className="flex items-center gap-2 cursor-pointer rounded-full hover:opacity-80 transition-opacity"
              onClick={() => { setData(null); setSearchTerm(''); stopAudio(); }}
            >
                <div className="w-8 h-8 bg-gradient-to-br from-sky-500 to-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
                    <Sparkles className="w-4 h-4" />
                </div>
                <span className="hidden sm:block text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 tracking-tight">
                    TourSense
                </span>
            </div>

            <div className="h-6 w-[1px] bg-slate-200 mx-1"></div>

            <div className="flex items-center gap-1 sm:gap-2">
                <button onClick={() => setIsMapModalOpen(true)} className="p-2 rounded-full hover:bg-slate-100 text-slate-600 hover:text-indigo-600 transition-colors">
                    <MapIcon className="w-5 h-5" />
                </button>
                <button onClick={() => setIsHotelModalOpen(true)} className="p-2 rounded-full hover:bg-slate-100 text-slate-600 hover:text-indigo-600 transition-colors">
                    <BedDouble className="w-5 h-5" />
                </button>
                <button onClick={() => setIsSOSOpen(true)} className="p-2 rounded-full hover:bg-rose-50 text-rose-500 transition-colors" title="Emergency SOS">
                    <LifeBuoy className="w-5 h-5" />
                </button>
                <button onClick={() => setIsChatOpen(true)} className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-full text-sm font-medium transition-all shadow-md ml-2">
                    <Bot className="w-4 h-4" />
                    <span className="hidden sm:inline">Travel AI</span>
                </button>
            </div>
        </div>
      </div>

      <ChatSidePanel isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      <SOSHub 
        isOpen={isSOSOpen} 
        onClose={() => setIsSOSOpen(false)} 
        location={data?.locationName || searchTerm || 'Sri Lanka'}
      />
      <HotelFinder location={data?.locationName || searchTerm} isOpen={isHotelModalOpen} onClose={() => setIsHotelModalOpen(false)} />

      {isMapModalOpen && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsMapModalOpen(false)}>
            <div className="bg-white rounded-3xl w-full max-w-4xl h-[80vh] overflow-hidden shadow-2xl relative flex flex-col" onClick={e => e.stopPropagation()}>
               <DirectionsMap onClose={() => setIsMapModalOpen(false)} initialDestination={searchTerm} />
            </div>
         </div>
      )}

      <FloatingReviewPanel isHidden={isChatOpen} />

      <main className={`w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 ${data || loading ? 'pt-28 sm:pt-32' : 'h-full flex flex-col'}`}>
        
        {!data && (
            <div className="flex-1 flex flex-col items-center justify-center gap-8 pt-28 sm:pt-32">
                <div className="text-center animate-fade-in-up">
                    <h1 className="text-4xl md:text-7xl font-black text-slate-900 mb-6 tracking-tighter">
                        Tour<span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-indigo-600">Sense.</span>
                    </h1>
                    <div className="flex items-center justify-center gap-2 mb-6 bg-indigo-50 px-5 py-2 rounded-full w-fit mx-auto border border-indigo-100 shadow-sm">
                        <Calendar className="w-4 h-4 text-indigo-500" />
                        <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">{todayStr}</span>
                    </div>
                    <p className="text-base md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed px-4 font-medium opacity-80">
                        The ultimate intelligent travel advisor. TourSense merges live satellite data, news cycles, and sensor arrays to guide your journey.
                    </p>
                </div>
                
                <div className="w-full max-w-2xl px-2">
                   <SearchBar onSearch={handleSearch} onTermChange={setSearchTerm} isLoading={loading} value={searchTerm} />
                </div>

                <div className="flex-1 min-h-[300px] w-full flex items-center justify-center animate-fade-in opacity-0 [animation-fill-mode:forwards] [animation-delay:0.3s]">
                    <SriLankaMap analyzing={loading} targetLocation={searchTerm} />
                </div>
            </div>
        )}

        {error && (
            <div className="max-w-2xl mx-auto bg-red-50 border border-red-200 text-red-600 p-6 rounded-3xl text-center mb-8 flex items-center justify-center gap-3 animate-shake font-black uppercase tracking-widest text-xs">
                <AlertCircle className="w-5 h-5" />
                {error}
            </div>
        )}

        {data && (
            <div className={`space-y-8 animate-fade-in-up pb-24 relative transition-all duration-500 ${loading ? 'opacity-40 grayscale-[0.5] pointer-events-none' : ''}`}>
                <div className="flex flex-col gap-6 border-b border-slate-200 pb-8">
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2 text-sky-600 font-bold text-[10px] uppercase tracking-widest bg-sky-50 px-4 py-1.5 rounded-full border border-sky-100">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div> Live Intelligence Feed
                            </div>
                            <button 
                                onClick={handleReadBriefing}
                                className={`flex items-center gap-2 px-4 py-1.5 rounded-full border transition-all text-[10px] font-black uppercase tracking-widest ${isReading ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-indigo-600 border-indigo-100'}`}
                            >
                                {isReading ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                                {isReading ? 'Stop Briefing' : 'Play Briefing'}
                            </button>
                        </div>
                        <h2 className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9]">{data.locationName}</h2>
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">{data.timestamp}</p>
                    </div>

                    <div className="w-full max-w-2xl">
                        <SearchBar onSearch={handleSearch} onTermChange={setSearchTerm} isLoading={loading} value={searchTerm} />
                    </div>

                    {data.imageUrl && (
                        <div className="relative w-full h-64 sm:h-[500px] rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100 group">
                            <img 
                                src={data.imageUrl} 
                                alt={data.locationName} 
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-[2000ms]" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
                            {data.floodInfo && data.floodInfo.status !== 'Normal' && (
                                <div className="absolute top-8 left-8 bg-rose-600 text-white px-6 py-3 rounded-full font-black text-xs flex items-center gap-2 shadow-2xl animate-pulse">
                                    <Waves className="w-5 h-5" /> FLOOD ALERT: {data.floodInfo.status.toUpperCase()}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <ScoreCard score={data.experienceScore} reasoning={data.scoreReasoning} />
                    <HazardPanel hazards={data.hazards} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <CrowdChart data={data.crowdLevel} />
                    </div>
                    <div className="lg:col-span-1">
                        <WeatherCard weather={data.weather} flood={data.floodInfo} />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <AccessInfo access={data.access} />
                    </div>
                    <div className="lg:col-span-2">
                        <ItineraryFlow itinerary={data.itinerary || []} />
                    </div>
                </div>

                <Alternatives alternatives={data.alternatives} onSelect={handleSearch} />

                {data.groundingSources && data.groundingSources.length > 0 && (
                    <div className="mt-12 pt-8 border-t border-slate-200">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-6 flex items-center gap-3">
                             <Info className="w-4 h-4 text-sky-500" /> Grounding Signal Origins
                        </h3>
                        <div className="flex flex-wrap gap-3">
                            {data.groundingSources.map((source, idx) => (
                                <a key={idx} href={source.uri} target="_blank" rel="noopener noreferrer" className="text-[10px] font-black text-sky-600 bg-sky-50 px-5 py-3 rounded-2xl border border-sky-100 transition-all flex items-center gap-2 hover:shadow-lg hover:-translate-y-1">
                                    {source.title || 'Data Stream'} <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                <div className="pt-12 flex justify-center">
                    <button onClick={() => { setData(null); setSearchTerm(''); stopAudio(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="bg-slate-900 hover:bg-slate-800 text-white px-12 py-6 rounded-full font-black text-sm shadow-2xl transition-all hover:-translate-y-1 flex items-center gap-4 uppercase tracking-[0.2em]">
                        <RefreshCcw className="w-5 h-5" /> Reset Environment
                    </button>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;
