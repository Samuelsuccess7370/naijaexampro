
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { createAIChatSession } from '../services/geminiService';
import { Chat, GenerateContentResponse } from '@google/genai';

interface AIChatTutorProps {
  initialContext: string;
  onClose: () => void;
}

const AIChatTutor: React.FC<AIChatTutorProps> = ({ initialContext, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [session, setSession] = useState<Chat | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chat = createAIChatSession(initialContext);
    setSession(chat);
    
    // Initial greeting
    setMessages([{ 
      role: 'model', 
      text: "Ehen! I'm here. Anything about this question you still don't quite understand? Ask me anything!" 
    }]);
  }, [initialContext]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || !session || isTyping) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsTyping(true);

    try {
      const responseStream = await session.sendMessageStream({ message: userMessage });
      
      let fullText = '';
      setMessages(prev => [...prev, { role: 'model', text: '' }]);

      for await (const chunk of responseStream) {
        const c = chunk as GenerateContentResponse;
        const textChunk = c.text || '';
        fullText += textChunk;
        
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: 'model', text: fullText };
          return updated;
        });
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: "E-ya! My connection small-small cut. Abeg, try ask me that one again." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div 
        className="mt-auto w-full max-w-2xl mx-auto bg-white rounded-t-[3rem] shadow-2xl flex flex-col h-[85vh] animate-in slide-in-from-bottom duration-500"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <i className="fas fa-robot text-xl"></i>
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">AI MasterClass</h3>
              <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                Tutor Online
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 transition-all"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-6 scroll-smooth"
        >
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}
            >
              <div className={`max-w-[85%] px-6 py-4 rounded-[1.8rem] text-sm leading-relaxed font-medium shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-slate-50 text-slate-700 border border-slate-100 rounded-tl-none'
              }`}>
                {msg.text || (
                  <div className="flex gap-1 py-1">
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isTyping && messages[messages.length-1].text !== '' && (
             <div className="flex justify-start">
               <div className="bg-slate-50 text-slate-400 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest">
                 Tutor is responding...
               </div>
             </div>
          )}
        </div>

        {/* Input */}
        <div className="p-6 sm:p-10 border-t border-slate-100 bg-white shrink-0">
          <div className="relative flex items-center">
            <input 
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask me to explain deeper..."
              className="w-full pl-6 pr-16 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] text-sm font-bold focus:border-indigo-600 focus:outline-none transition-all placeholder:text-slate-300"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className={`absolute right-3 w-12 h-12 rounded-2xl flex items-center justify-center transition-all active:scale-90 ${
                input.trim() && !isTyping ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-slate-200 text-slate-400'
              }`}
            >
              <i className={`fas ${isTyping ? 'fa-circle-notch fa-spin' : 'fa-paper-plane'}`}></i>
            </button>
          </div>
          <p className="text-center mt-4 text-[9px] font-black text-slate-300 uppercase tracking-widest">
            AI can make mistakes. Verify your facts with the syllabus.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIChatTutor;
