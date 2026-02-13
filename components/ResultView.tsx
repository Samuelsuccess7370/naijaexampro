
import React, { useState } from 'react';
import { ExamSession, Question } from '../types';
import AITutor from './AITutor';

interface ResultViewProps {
  session: ExamSession;
  onClose: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ session, onClose }) => {
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewIdx, setReviewIdx] = useState(0);

  const correctCount = session.userAnswers.filter((a, i) => a === session.questions[i]?.correctIndex).length;
  const total = session.questions.length;
  const percentage = (correctCount / total) * 100;

  const getEncouragement = () => {
    if (percentage >= 80) return "Oga! You're a Genius! Keep it up!";
    if (percentage >= 60) return "Ehen! Now you're getting there. Small more practice!";
    if (percentage >= 40) return "You tried, but you need to sit up for JAMB!";
    return "Don't give up! Retake the session and read well!";
  };

  if (reviewMode) {
    const currentQ = session.questions[reviewIdx];
    const userAnswer = session.userAnswers[reviewIdx];
    const isCorrect = userAnswer === currentQ.correctIndex;

    return (
      <div className="fixed inset-0 z-[300] bg-white dark:bg-slate-950 flex flex-col animate-in slide-in-from-right duration-500">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between glass sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setReviewMode(false)} className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center active:scale-90 transition-all">
              <i className="fas fa-arrow-left"></i>
            </button>
            <div>
              <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Reviewing Session</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Question {reviewIdx + 1} of {total}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 max-w-2xl mx-auto w-full space-y-8">
          <div className={`p-8 rounded-[2.5rem] border ${isCorrect ? 'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-100 dark:border-emerald-500/20' : 'bg-rose-50 dark:bg-rose-500/5 border-rose-100 dark:border-rose-500/20'}`}>
            <div className="flex items-center gap-2 mb-6">
               <i className={`fas ${isCorrect ? 'fa-check-circle text-emerald-500' : 'fa-times-circle text-rose-500'} text-xl`}></i>
               <span className={`text-xs font-black uppercase tracking-widest ${isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                 {isCorrect ? 'Correct Answer' : 'Incorrect Answer'}
               </span>
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white leading-snug">{currentQ.text}</h2>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {currentQ.options.map((opt, i) => {
              const isCorrectOpt = i === currentQ.correctIndex;
              const isUserOpt = i === userAnswer;
              let borderClass = "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900";
              if (isCorrectOpt) borderClass = "border-emerald-500 bg-emerald-500/10";
              if (isUserOpt && !isCorrectOpt) borderClass = "border-rose-500 bg-rose-500/10";

              return (
                <div key={i} className={`p-5 rounded-2xl border-2 flex items-center gap-4 ${borderClass}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${isCorrectOpt ? 'bg-emerald-500 text-white' : isUserOpt ? 'bg-rose-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                    {String.fromCharCode(65 + i)}
                  </div>
                  <span className={`text-sm font-bold ${isCorrectOpt ? 'text-emerald-900 dark:text-emerald-400' : isUserOpt ? 'text-rose-900 dark:text-rose-400' : 'text-slate-600 dark:text-slate-400'}`}>{opt}</span>
                  {isCorrectOpt && <i className="fas fa-check-circle text-emerald-500 ml-auto"></i>}
                  {isUserOpt && !isCorrectOpt && <i className="fas fa-times-circle text-rose-500 ml-auto"></i>}
                </div>
              );
            })}
          </div>

          <AITutor 
            question={currentQ.text} 
            correctAnswer={currentQ.options[currentQ.correctIndex]}
            userAnswer={userAnswer !== null ? currentQ.options[userAnswer] : undefined}
            options={currentQ.options}
          />
        </div>

        <div className="p-8 border-t border-slate-100 dark:border-slate-800 glass">
          <div className="flex gap-4">
            <button 
              disabled={reviewIdx === 0}
              onClick={() => setReviewIdx(prev => prev - 1)}
              className="flex-1 py-5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-black text-xs uppercase tracking-widest disabled:opacity-30"
            >
              Previous
            </button>
            <button 
              disabled={reviewIdx === total - 1}
              onClick={() => setReviewIdx(prev => prev + 1)}
              className="flex-1 py-5 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-widest disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[300] bg-white dark:bg-slate-950 flex flex-col p-8 overflow-y-auto animate-in zoom-in-95 duration-500">
      <div className="max-w-md mx-auto w-full flex flex-col items-center py-10 space-y-10">
        
        {/* Animated Trophy Icon */}
        <div className="relative">
          <div className="w-32 h-32 bg-amber-400 rounded-[2.5rem] flex items-center justify-center text-white text-5xl shadow-2xl shadow-amber-200 dark:shadow-none animate-bounce">
            <i className="fas fa-trophy"></i>
          </div>
          <div className="absolute -top-4 -right-4 w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-indigo-600 shadow-xl">
             <i className="fas fa-star animate-pulse"></i>
          </div>
        </div>

        {/* Score Display */}
        <div className="text-center space-y-2">
           <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Awesome Work!</h2>
           <p className="text-lg font-bold text-slate-500 dark:text-slate-400 italic">{getEncouragement()}</p>
        </div>

        <div className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] p-8 flex justify-between items-center">
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Score</p>
              <h3 className="text-4xl font-black text-indigo-600 tracking-tighter">{correctCount} <span className="text-xl text-slate-300">/ {total}</span></h3>
           </div>
           <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Percentage</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{Math.round(percentage)}%</h3>
           </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 w-full">
           <div className="bg-emerald-50 dark:bg-emerald-500/5 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-500/20 text-center">
              <i className="fas fa-circle-check text-emerald-500 text-xl mb-3"></i>
              <h4 className="text-2xl font-black text-emerald-700 dark:text-emerald-400">{correctCount}</h4>
              <p className="text-[10px] font-black uppercase text-emerald-600/60 tracking-widest">Correct</p>
           </div>
           <div className="bg-rose-50 dark:bg-rose-500/5 p-6 rounded-3xl border border-rose-100 dark:border-rose-500/20 text-center">
              <i className="fas fa-circle-xmark text-rose-500 text-xl mb-3"></i>
              <h4 className="text-2xl font-black text-rose-700 dark:text-rose-400">{total - correctCount}</h4>
              <p className="text-[10px] font-black uppercase text-rose-600/60 tracking-widest">Wrong</p>
           </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full space-y-4 pt-6">
           <button 
             onClick={() => setReviewMode(true)}
             className="w-full py-6 bg-white dark:bg-slate-900 border-2 border-indigo-600 text-indigo-600 rounded-3xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-600 hover:text-white transition-all active:scale-95 flex items-center justify-center gap-3"
           >
              <i className="fas fa-book-open"></i>
              Review Questions
           </button>
           <button 
             onClick={onClose}
             className="w-full py-6 bg-slate-900 dark:bg-indigo-600 text-white rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl active:scale-95 transition-all"
           >
              Done & Return Home
           </button>
        </div>

        <p className="text-[9px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-[0.3em]">Session completed at {new Date(session.endTime || Date.now()).toLocaleTimeString()}</p>
      </div>
    </div>
  );
};

export default ResultView;
