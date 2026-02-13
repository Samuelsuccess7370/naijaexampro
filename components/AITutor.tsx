
import React, { useState } from 'react';
import { getAITutorExplanation } from '../services/geminiService';
import AIChatTutor from './AIChatTutor';

interface AITutorProps {
  question: string;
  correctAnswer: string;
  userAnswer?: string;
  options?: string[];
}

const AITutor: React.FC<AITutorProps> = ({ question, correctAnswer, userAnswer, options = [] }) => {
  const [isExpOpen, setIsExpOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);

  const contextString = `
    Question: ${question}
    Options: ${options.join(', ')}
    Student Answer: ${userAnswer || 'Not answered'}
    Correct Answer: ${correctAnswer}
  `;

  const handleAskAI = async () => {
    if (explanation) {
      setIsExpOpen(true);
      return;
    }
    setLoading(true);
    setIsExpOpen(true);
    try {
      const result = await getAITutorExplanation(question, userAnswer || "No answer provided", correctAnswer);
      setExplanation(result);
    } catch (err) {
      setExplanation("E-ya! I'm having small network issues. Abeg try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6">
      {!isExpOpen ? (
        <button 
          onClick={handleAskAI}
          className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-2xl text-sm font-bold hover:bg-indigo-100 transition-all active:scale-[0.98]"
        >
          <i className="fas fa-sparkles text-indigo-500"></i>
          Explain this with Naija AI
        </button>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-inner animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center mb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xs shadow-lg shadow-indigo-100">
                <i className="fas fa-robot"></i>
              </div>
              <div>
                <span className="text-sm font-black text-slate-800 tracking-tight block">AI MasterClass</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Quick Explanation</span>
              </div>
            </div>
            <button 
              onClick={() => setIsExpOpen(false)} 
              className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200 transition-all"
            >
              <i className="fas fa-times text-xs"></i>
            </button>
          </div>
          
          {loading ? (
            <div className="flex flex-col items-center py-10 gap-4">
              <div className="flex gap-2">
                <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce"></div>
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Analyzing Concept...</p>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-700">
              <div className="text-sm text-slate-700 leading-relaxed font-medium">
                {explanation}
              </div>
              
              <div className="pt-4 border-t border-slate-200">
                <button 
                  onClick={() => setIsChatOpen(true)}
                  className="w-full py-4 bg-white border-2 border-indigo-600 text-indigo-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all active:scale-95 shadow-lg shadow-indigo-100/50 flex items-center justify-center gap-3"
                >
                  <i className="fas fa-comments"></i>
                  Chat with Tutor for more
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {isChatOpen && (
        <AIChatTutor 
          initialContext={contextString} 
          onClose={() => setIsChatOpen(false)} 
        />
      )}
    </div>
  );
};

export default AITutor;
