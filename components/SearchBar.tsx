import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { toast } from 'sonner';

interface SearchBarProps {
  onSearch: (term: string) => void;
  onTermChange?: (term: string) => void;
  isLoading: boolean;
  value?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, onTermChange, isLoading, value = '' }) => {
  const [term, setTerm] = useState(value);
  const [loadingText, setLoadingText] = useState('Initializing...');

  // Sync internal term with external value (e.g., when clicking an alternative)
  useEffect(() => {
    setTerm(value);
  }, [value]);

  // Cycle through loading states to simulate complex ML processing
  useEffect(() => {
    if (!isLoading) return;
    
    const steps = ["Sensors...", "History...", "Crowds...", "Hazards...", "Finalizing..."];
    let stepIndex = 0;
    setLoadingText(steps[0]);

    const interval = setInterval(() => {
        stepIndex = (stepIndex + 1) % steps.length;
        setLoadingText(steps[stepIndex]);
    }, 1200);

    return () => clearInterval(interval);
  }, [isLoading]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setTerm(newVal);
    if (onTermChange) onTermChange(newVal);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.trim()) {
      toast.error('Enter a destination to analyze.', {
        duration: 4000,
        position: 'top-center',
      });
      return;
    }
    onSearch(term);
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full z-10">
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-sky-400 to-indigo-500 rounded-full opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
        <input
          type="text"
          value={term}
          onChange={handleChange}
          placeholder="Search destination..."
          className="relative w-full py-3.5 sm:py-5 pl-10 sm:pl-14 pr-[90px] sm:pr-40 text-[12px] sm:text-xl text-slate-800 bg-white/95 backdrop-blur-md border-2 border-slate-100 rounded-full shadow-2xl focus:outline-none focus:border-sky-400 transition-all disabled:opacity-80 placeholder:text-slate-400 font-bold"
          disabled={isLoading}
        />
        <Search className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5 sm:w-6 sm:h-6" />
        <button
          type="submit"
          disabled={isLoading}
          className="absolute right-1.5 sm:right-2 top-1.5 bottom-1.5 sm:top-2 sm:bottom-2 bg-slate-900 hover:bg-slate-800 text-white px-3.5 sm:px-8 rounded-full font-black text-[10px] sm:text-xs uppercase tracking-[0.15em] transition-all disabled:opacity-60 shadow-lg flex items-center justify-center gap-2"
        >
          {isLoading ? (
             <>
               <span className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0"></span>
               <span className="max-w-[55px] sm:max-w-none truncate animate-pulse">
                 {loadingText}
               </span>
             </>
          ) : (
             'Analyze'
          )}
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
