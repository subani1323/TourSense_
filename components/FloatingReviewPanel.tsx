
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Camera, X, Upload, Star, MapPin, Loader2, Plus, Image as ImageIcon, Trash2, AlertCircle, Search, WifiOff } from 'lucide-react';
import { Review } from '../types';
import { getReviews, uploadReview } from '../services/reviewService';

interface FloatingReviewPanelProps {
  isHidden?: boolean;
}

const FloatingReviewPanel: React.FC<FloatingReviewPanelProps> = ({ isHidden = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  
  // Search / Filter State
  const [searchTerm, setSearchTerm] = useState('');
  
  // Upload Form State
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [imageFiles, setImageFiles] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    setIsLoading(true);
    try {
        const data = await getReviews();
        setReviews(data);
        // Detect if we are using seed data or if fetch failed
        setIsDemoMode(data.some(r => r.id.startsWith('seed-')) || data.length === 0);
    } catch (e) {
        setIsDemoMode(true);
    } finally {
        setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages: string[] = [];
      let processedCount = 0;
      
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            newImages.push(reader.result as string);
          }
          processedCount++;
          if (processedCount === files.length) {
            setImageFiles(prev => [...prev, ...newImages]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !comment || !name) return;

    setIsUploading(true);
    setErrorMessage(null);

    try {
      await uploadReview({
        locationName: location,
        userName: name,
        rating,
        text: comment,
        imageUrls: imageFiles.length > 0 ? imageFiles : undefined,
        userAvatar: undefined
      });
      
      setName('');
      setLocation('');
      setComment('');
      setRating(5);
      setImageFiles([]);
      setSearchTerm('');
      
      await loadData();
    } catch (error: any) {
      setErrorMessage(error.message || "Upload failed. Using local storage fallback.");
    } finally {
      setIsUploading(false);
    }
  };

  const filteredReviews = reviews.filter(review => 
    review.locationName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isHidden) return null;

  return createPortal(
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-8 right-6 z-[9999] group flex items-center justify-center w-14 h-14 rounded-full bg-slate-900 border border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_30px_rgba(6,182,212,0.6)] transition-all duration-300 ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}
      >
        <div className="absolute inset-0 rounded-full bg-cyan-500/10 animate-ping"></div>
        <Camera className="w-6 h-6 text-cyan-400 group-hover:text-white transition-colors" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          
          <div className="relative w-full md:w-[480px] h-full bg-[#0b1121]/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl flex flex-col animate-slide-in-right">
            
            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-slate-900/50">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"></span>
                  Live Review Stream
                </h2>
                <div className="flex items-center gap-2 mt-1.5">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border tracking-widest ${isDemoMode ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                        {isDemoMode ? 'DEMO MODE' : 'STREAMS ACTIVE'}
                    </span>
                    {isDemoMode && <WifiOff className="w-3 h-3 text-amber-400" />}
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 border-b border-white/5 bg-[#0b1121]/50 backdrop-blur-md sticky top-0 z-10">
                <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
                    <div className="relative bg-slate-900 rounded-xl flex items-center border border-white/10 overflow-hidden">
                        <Search className="absolute left-3.5 w-4 h-4 text-slate-500" />
                        <input 
                            type="text" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search locations..." 
                            className="w-full bg-transparent border-none text-xs font-bold text-white placeholder:text-slate-600 pl-11 pr-4 py-3.5 focus:ring-0 outline-none"
                        />
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
              <div className="relative group rounded-3xl p-0.5 bg-gradient-to-br from-cyan-500/20 via-indigo-500/20 to-transparent">
                <div className="bg-slate-900/80 rounded-3xl p-5 relative overflow-hidden backdrop-blur-xl border border-white/5">
                  <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Broadcast Signals
                  </h3>

                  {errorMessage && (
                    <div className="bg-rose-500/10 border border-rose-500/50 rounded-xl p-3 mb-4 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <p className="text-[10px] text-rose-200 font-bold leading-relaxed">{errorMessage}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                     <div className="grid grid-cols-2 gap-3">
                       <input
                        type="text"
                        placeholder="Operator"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-800/40 border border-white/5 rounded-xl px-4 py-3 text-[11px] font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/30 transition-all"
                      />
                      <input
                        type="text"
                        placeholder="Sector"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full bg-slate-800/40 border border-white/5 rounded-xl px-4 py-3 text-[11px] font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/30 transition-all"
                      />
                     </div>
                    
                    <textarea
                      placeholder="Message..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-800/40 border border-white/5 rounded-xl px-4 py-3 text-[11px] font-medium text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/30 transition-all resize-none"
                    />

                    <div className="flex items-center justify-between">
                      <div className="flex gap-1 bg-slate-800/50 p-1.5 rounded-xl border border-white/5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="focus:outline-none transition-all hover:scale-125"
                          >
                            <Star className={`w-4 h-4 ${star <= rating ? 'fill-cyan-400 text-cyan-400' : 'text-slate-700'}`} />
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" multiple onChange={handleFileChange} />
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2.5 rounded-xl bg-slate-800/50 border border-white/10 text-slate-400 hover:text-white transition-all">
                          <ImageIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isUploading || !location || !comment || !name}
                      className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-[10px] font-black tracking-[0.2em] shadow-lg shadow-cyan-900/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all uppercase"
                    >
                      {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Transmit Moment'}
                    </button>
                  </form>
                </div>
              </div>

              <div className="space-y-4 pb-12">
                <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex justify-between px-1">
                    <span>Transmission Feed</span>
                    {searchTerm && <span className="text-cyan-400">"{searchTerm}"</span>}
                </h3>
                
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => <div key={i} className="animate-pulse bg-slate-800/40 rounded-2xl h-32 w-full border border-white/5"></div>)}
                  </div>
                ) : filteredReviews.length === 0 ? (
                  <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-white/5 border-dashed">
                    <p className="text-slate-600 text-[10px] font-black uppercase tracking-widest">No sector results found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredReviews.map((review, idx) => (
                      <div key={review.id} className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 hover:bg-slate-800/40 transition-all group/card backdrop-blur-sm animate-fade-in-up" style={{ animationDelay: `${idx * 50}ms` }}>
                        <div className="flex items-start gap-4">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shrink-0 border border-white/10 shadow-lg">
                            <span className="text-xs font-black text-white">{review.userName.charAt(0)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h4 className="text-white text-sm font-black truncate tracking-tight group-hover/card:text-cyan-400 transition-colors">{review.locationName}</h4>
                                <div className="flex items-center gap-1.5 text-[9px] text-slate-500 mt-0.5 font-bold uppercase tracking-tighter">
                                  <span className="text-indigo-400">{review.userName}</span>
                                  <span className="opacity-20">|</span>
                                  <span>{new Date(review.timestamp).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <div className="flex gap-0.5 mt-1">
                                {[...Array(5)].map((_, i) => <Star key={i} className={`w-2.5 h-2.5 ${i < review.rating ? 'fill-cyan-400 text-cyan-400' : 'text-slate-800'}`} />)}
                              </div>
                            </div>
                            <p className="text-slate-300 text-xs leading-relaxed font-medium mb-3">{review.text}</p>
                            {review.imageUrls && review.imageUrls.length > 0 && (() => {
                              const validUrls = review.imageUrls.filter((url): url is string => typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')));
                              return validUrls.length > 0 && (
                              <div className={`grid gap-2 ${validUrls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                                {validUrls.slice(0, 2).map((url, imgIdx) => (
                                    <div key={imgIdx} className="relative rounded-xl overflow-hidden h-32 border border-white/10">
                                        <img src={url} alt="Visit" className="w-full h-full object-cover transition-transform group-hover/card:scale-105" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
                                    </div>
                                ))}
                              </div>
                            );
                            })()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 20px; }
        @keyframes slide-in-right {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in-right { animation: slide-in-right 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </>,
    document.body
  );
};

export default FloatingReviewPanel;
