
import React, { useState, useEffect, useRef } from 'react';
import { SpellingWord } from '../types';
import { generateSpellingWords, generateSpellingAudio, decode, decodeAudioData } from '../services/geminiService';
import { addCoins } from '../services/userService';

type Difficulty = 'easy' | 'medium' | 'hard';

const SpellingBee: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [words, setWords] = useState<SpellingWord[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [coinsEarned, setCoinsEarned] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  const startSession = async (diff: Difficulty) => {
    setDifficulty(diff);
    setLoading(true);
    try {
      const result = await generateSpellingWords(5, diff);
      setWords(result);
      setLoading(false);
    } catch (err) {
      alert("E-ya! Failed to fetch words. Check your connection.");
      onClose();
    }
  };

  const getRewardAmount = () => {
    switch(difficulty) {
      case 'easy': return 5;
      case 'medium': return 10;
      case 'hard': return 20;
      default: return 5;
    }
  };

  const getPlaybackRate = () => {
    switch(difficulty) {
      case 'easy': return 1.0;
      case 'medium': return 1.1;
      case 'hard': return 1.25;
      default: return 1.0;
    }
  };

  const playWord = async () => {
    if (playing || !words[currentIdx]) return;
    setPlaying(true);
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const ctx = audioContextRef.current;
      const base64 = await generateSpellingAudio(words[currentIdx].word);
      const audioBuffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.playbackRate.value = getPlaybackRate();
      source.connect(ctx.destination);
      source.onended = () => setPlaying(false);
      source.start();
    } catch (err) {
      console.error(err);
      setPlaying(false);
    }
  };

  const checkSpelling = () => {
    const correctWord = words[currentIdx].word.trim().toLowerCase();
    const userTyped = input.trim().toLowerCase();

    if (userTyped === correctWord) {
      setFeedback('correct');
      const reward = getRewardAmount();
      addCoins(reward);
      setCoinsEarned(prev => prev + reward);
      setTimeout(() => {
        if (currentIdx < words.length - 1) {
          setCurrentIdx(prev => prev + 1);
          setInput('');
          setFeedback(null);
        } else {
          setFeedback(null);
          // End of session logic could go here
        }
      }, 1500);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  // Level Selection Screen
  if (!difficulty) {
    return (
      <div className="fixed inset-0 z-[200] bg-white dark:bg-slate-950 flex flex-col p-8 animate-in fade-in duration-300">
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 bg-rose-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                <i className="fas fa-microphone-lines text-xl"></i>
             </div>
             <div>
                <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight italic">Naija Spelling Bee</h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Challenge Level</p>
             </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-1 flex flex-col justify-center gap-6 max-w-md mx-auto w-full">
           <button 
             onClick={() => startSession('easy')}
             className="group relative overflow-hidden p-8 rounded-[2.5rem] bg-emerald-500 text-white text-left transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-emerald-200 dark:shadow-none"
           >
              <div className="relative z-10">
                <h3 className="text-3xl font-black">Easy</h3>
                <p className="text-emerald-100 font-medium mt-1">Simple words • 1.0x Speed</p>
                <div className="mt-4 flex items-center gap-1.5 font-black text-xs uppercase tracking-widest">
                  <i className="fas fa-coins"></i> +5 per word
                </div>
              </div>
              <i className="fas fa-seedling absolute -bottom-4 -right-4 text-8xl opacity-20 group-hover:scale-110 transition-transform"></i>
           </button>

           <button 
             onClick={() => startSession('medium')}
             className="group relative overflow-hidden p-8 rounded-[2.5rem] bg-amber-500 text-white text-left transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-amber-200 dark:shadow-none"
           >
              <div className="relative z-10">
                <h3 className="text-3xl font-black">Medium</h3>
                <p className="text-amber-100 font-medium mt-1">Exam standard • 1.1x Speed</p>
                <div className="mt-4 flex items-center gap-1.5 font-black text-xs uppercase tracking-widest">
                  <i className="fas fa-coins"></i> +10 per word
                </div>
              </div>
              <i className="fas fa-graduation-cap absolute -bottom-4 -right-4 text-8xl opacity-20 group-hover:scale-110 transition-transform"></i>
           </button>

           <button 
             onClick={() => startSession('hard')}
             className="group relative overflow-hidden p-8 rounded-[2.5rem] bg-rose-600 text-white text-left transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-rose-200 dark:shadow-none"
           >
              <div className="relative z-10">
                <h3 className="text-3xl font-black">Hard</h3>
                <p className="text-rose-100 font-medium mt-1">Complex Lexis • 1.25x Speed</p>
                <div className="mt-4 flex items-center gap-1.5 font-black text-xs uppercase tracking-widest">
                  <i className="fas fa-coins"></i> +20 per word
                </div>
              </div>
              <i className="fas fa-brain absolute -bottom-4 -right-4 text-8xl opacity-20 group-hover:scale-110 transition-transform"></i>
           </button>
        </div>
      </div>
    );
  }

  if (loading) return (
    <div className="fixed inset-0 z-[200] bg-rose-600 flex flex-col items-center justify-center text-white">
      <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mb-6"></div>
      <h2 className="text-2xl font-black uppercase tracking-tighter">Setting up the Stage...</h2>
    </div>
  );

  const current = words[currentIdx];

  return (
    <div className="fixed inset-0 z-[200] bg-white dark:bg-slate-950 flex flex-col">
      <div className="p-6 flex items-center justify-between border-b border-rose-50 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <i className="fas fa-microphone-lines"></i>
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight italic">Naija Spelling Bee</h2>
            <div className="flex items-center gap-2">
               <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                 difficulty === 'easy' ? 'bg-emerald-500 text-white' :
                 difficulty === 'medium' ? 'bg-amber-500 text-white' :
                 'bg-rose-600 text-white'
               }`}>{difficulty} Mode</span>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
          <i className="fas fa-times"></i>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 max-w-xl mx-auto w-full space-y-12 flex flex-col justify-center">
        {/* Progress */}
        <div className="flex justify-center gap-2">
          {words.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${
              i < currentIdx ? 'bg-emerald-500 w-8' : i === currentIdx ? 'bg-rose-600 w-12' : 'bg-slate-100 dark:bg-slate-800 w-4'
            }`}></div>
          ))}
        </div>

        {/* Listen Area */}
        <div className="flex flex-col items-center gap-8">
          <button 
            onClick={playWord}
            disabled={playing}
            className={`w-32 h-32 rounded-full flex items-center justify-center text-white transition-all shadow-2xl relative ${
              playing ? 'bg-rose-400 scale-95' : 'bg-rose-600 hover:scale-105 active:scale-95 shadow-rose-200 dark:shadow-none'
            }`}
          >
            {playing && <div className="absolute inset-0 rounded-full border-4 border-white animate-ping"></div>}
            <i className={`fas ${playing ? 'fa-volume-high' : 'fa-play'} text-4xl`}></i>
          </button>
          <p className="text-xs font-black text-rose-500 uppercase tracking-widest text-center">Tap to Hear the Word</p>
        </div>

        {/* Input Area */}
        <div className="space-y-6">
          <div className="relative">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && checkSpelling()}
              placeholder="Type spelling here..."
              className={`w-full p-6 text-center text-3xl font-black rounded-3xl border-4 focus:outline-none transition-all uppercase tracking-widest ${
                feedback === 'correct' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' :
                feedback === 'wrong' ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-600 animate-shake' :
                'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-rose-600'
              }`}
              autoFocus
            />
            {feedback === 'correct' && (
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-emerald-500 font-black text-xl animate-bounce">
                BADO! +{getRewardAmount()} Coins
              </div>
            )}
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Context Sentence</h4>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 italic">
              "{current.sentence}"
            </p>
          </div>
        </div>

        <button 
          onClick={checkSpelling}
          disabled={!input.trim() || feedback === 'correct'}
          className="w-full py-6 bg-slate-900 dark:bg-slate-800 text-white rounded-3xl font-black text-lg shadow-xl shadow-slate-200 dark:shadow-none active:scale-95 transition-all"
        >
          Check Spelling
        </button>
      </div>

      <div className="p-8 border-t border-slate-50 dark:border-slate-800 flex justify-center">
         <div className="flex items-center gap-2 text-amber-500 bg-amber-50 dark:bg-amber-500/10 px-6 py-2 rounded-full border border-amber-100 dark:border-amber-500/20">
           <i className="fas fa-coins animate-pulse"></i>
           <span className="font-black text-sm tracking-tight">Session Earnings: {coinsEarned}</span>
         </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake { animation: shake 0.2s cubic-bezier(.36,.07,.19,.97) both; }
      `}</style>
    </div>
  );
};

export default SpellingBee;
