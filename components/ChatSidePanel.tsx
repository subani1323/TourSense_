import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Sparkles, Image as ImageIcon, MessageSquare } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendChatMessage } from '../services/geminiService';

interface ChatSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChatSidePanel: React.FC<ChatSidePanelProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: 'Ayubowan! I am your TourSense AI guide. Ask me about itineraries, hidden gems, or safety tips for Sri Lanka.',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const responseText = await sendChatMessage(userMsg.text);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  // Helper to parse text with basic markdown images support
  const renderMessageText = (text: string) => {
    // Split by image markdown syntax ![Alt](URL)
    const parts = text.split(/(!\[.*?\]\(.*?\))/g);
    
    return parts.map((part, i) => {
      const imgMatch = part.match(/!\[(.*?)\]\((.*?)\)/);
      if (imgMatch) {
        return (
          <div key={i} className="my-3 rounded-xl overflow-hidden shadow-lg border border-slate-700/50 group cursor-pointer">
            <div className="relative">
               <img 
                src={imgMatch[2]} 
                alt={imgMatch[1]} 
                className="w-full h-auto object-cover transition-transform group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-sm px-2 py-1 rounded text-[10px] text-white flex items-center gap-1">
                <ImageIcon className="w-3 h-3" />
                Generated View
              </div>
            </div>
          </div>
        );
      }
      
      // Render text lines, stripping asterisks for bold if any slip through
      return part.split('\n').map((line, j) => {
          if (!line.trim()) return null;
          // Remove markdown bold syntax (**)
          const cleanLine = line.replace(/\*\*/g, '');
          return <p key={`${i}-${j}`} className="mb-2 last:mb-0">{cleanLine}</p>;
      });
    });
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Slide-out Panel */}
      <div className={`fixed right-0 top-0 h-full w-full sm:w-[400px] bg-slate-900 z-50 transform transition-transform duration-300 ease-in-out shadow-2xl border-l border-slate-700 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-md absolute top-0 w-full z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-900/50">
               <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold tracking-wide text-sm">TourSense AI</h2>
              <span className="text-[10px] text-green-400 font-mono flex items-center gap-1">
                 <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span> ONLINE
              </span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Area */}
        <div className="absolute top-16 bottom-20 w-full overflow-y-auto p-4 space-y-4 bg-slate-900/95 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex items-start gap-3 max-w-[90%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-slate-700' : 'bg-cyan-900/20 border border-cyan-500/30'}`}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-slate-300" /> : <Sparkles className="w-4 h-4 text-cyan-300" />}
              </div>
              <div 
                className={`p-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-slate-700 to-slate-800 text-white rounded-tr-sm' 
                    : 'bg-cyan-500/5 border border-cyan-500/10 text-slate-200 rounded-tl-sm shadow-[0_0_15px_rgba(34,211,238,0.05)]'
                }`}
              >
                {renderMessageText(msg.text)}
              </div>
            </div>
          ))}
          {isTyping && (
             <div className="flex items-center gap-2 ml-12">
                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 w-full p-4 border-t border-slate-800 bg-slate-900">
           <form onSubmit={handleSend} className="relative">
             <input
               type="text"
               value={inputValue}
               onChange={(e) => setInputValue(e.target.value)}
               placeholder="Ask about trips, hotels, or request a picture..."
               className="w-full bg-slate-800 text-slate-200 pl-4 pr-12 py-3 rounded-xl border border-slate-700 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-slate-500"
             />
             <button 
               type="submit"
               disabled={!inputValue.trim() || isTyping}
               className="absolute right-2 top-2 bottom-2 bg-cyan-600 hover:bg-cyan-500 text-white px-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
             >
               <Send className="w-4 h-4" />
             </button>
           </form>
        </div>
      </div>
    </>
  );
};

export default ChatSidePanel;