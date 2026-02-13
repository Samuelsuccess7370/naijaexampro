
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { ExamType, SessionMode, Subject, Question, ExamSession, UserStats, BattleOpponent, LeaderboardEntry } from './types';
import { SUBJECTS, JAMB_TIME_LIMIT, WAEC_TIME_LIMIT, NECO_TIME_LIMIT, AD_CONFIG } from './constants';
import { generateMockQuestions } from './services/geminiService';
import { getOfflineStorage, getDownloadedSubjectIds } from './services/offlineService';
import { getUserStats, addCoins, deductCoins, updateUserStats, generateOpponent, getLeaderboardData, checkAchievements } from './services/userService';
import AdBanner from './components/AdBanner';
import AITutor from './components/AITutor';
import OfflineManager from './components/OfflineManager';
import Achievements from './components/Achievements';
import NoteScanner from './components/NoteScanner';
import SpellingBee from './components/SpellingBee';
import Leaderboard from './components/Leaderboard';
import ResultView from './components/ResultView';

// --- Interstitial Ad Component ---
const InterstitialAd: React.FC<{ onDismiss: () => void }> = ({ onDismiss }) => {
  const [timeLeft, setTimeLeft] = useState(5);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-900 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-300">
      <div className="absolute top-6 right-6">
        <button 
          disabled={timeLeft > 0}
          onClick={onDismiss}
          className={`w-12 h-12 rounded-full flex items-center justify-center font-black transition-all ${
            timeLeft > 0 ? 'bg-slate-800 text-slate-500' : 'bg-white text-slate-900 shadow-xl scale-110 active:scale-95'
          }`}
        >
          {timeLeft > 0 ? timeLeft : <i className="fas fa-times"></i>}
        </button>
      </div>

      <div className="max-w-md w-full space-y-10 animate-in zoom-in-95 duration-500 delay-150">
        <div className="w-32 h-32 bg-indigo-600 rounded-[3rem] mx-auto flex items-center justify-center text-white shadow-2xl shadow-indigo-500/50">
          <i className="fas fa-crown text-5xl text-amber-300"></i>
        </div>
        
        <div className="space-y-4">
          <h2 className="text-4xl font-black text-white tracking-tighter">Upgrade to Premium</h2>
          <p className="text-slate-400 font-medium">Join 50,000+ Nigerian students who have passed their exams with NaijaExam Pro. No ads, more features!</p>
        </div>

        <button className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black text-lg shadow-xl shadow-indigo-900 transition-all hover:bg-indigo-50 active:scale-95">
          Get Lifetime Access — ₦2,500
        </button>

        <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Ad ID: {AD_CONFIG.interstitialId}</p>
      </div>
    </div>
  );
};

// --- Rewarded Ad Component ---
const RewardedAd: React.FC<{ onReward: () => void, onCancel: () => void }> = ({ onReward, onCancel }) => {
  const [timeLeft, setTimeLeft] = useState(8);
  const [rewarded, setRewarded] = useState(false);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setRewarded(true);
    }
  }, [timeLeft]);

  return (
    <div className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center p-8 text-center">
      <div className="absolute top-6 right-6">
        <button onClick={onCancel} className="text-white/50 hover:text-white transition-colors">
          <i className="fas fa-times text-2xl"></i>
        </button>
      </div>

      <div className="max-w-xs w-full space-y-8">
        <div className="relative w-48 h-48 mx-auto">
          <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
          <div 
            className="absolute inset-0 border-4 border-amber-500 rounded-full transition-all duration-1000"
            style={{ 
              clipPath: `polygon(50% 50%, -50% -50%, ${100 - (timeLeft/8)*100}% -50%, 150% 150%)`,
              transform: 'rotate(-90deg)'
            }}
          ></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <i className={`fas fa-coins text-6xl text-amber-500 ${timeLeft === 0 ? 'animate-bounce' : 'animate-pulse'}`}></i>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Watching Ad...</h2>
          <p className="text-slate-400 text-sm font-medium">Reward: <span className="text-amber-500 font-bold">+20 Coins</span></p>
        </div>

        {rewarded ? (
          <button 
            onClick={onReward}
            className="w-full py-5 bg-amber-500 text-slate-900 rounded-2xl font-black text-lg animate-in zoom-in duration-300"
          >
            CLAIM REWARD
          </button>
        ) : (
          <div className="text-slate-500 font-black text-sm tracking-[0.3em] uppercase">
            Available in {timeLeft}s
          </div>
        )}
        
        <p className="text-[9px] text-slate-700 font-bold uppercase">Ad Unit: {AD_CONFIG.rewardedId}</p>
      </div>
    </div>
  );
};

// --- Theme Toggle Component ---
const ThemeToggle: React.FC<{ isDark: boolean, onToggle: () => void }> = ({ isDark, onToggle }) => (
  <button 
    onClick={onToggle}
    className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all active:scale-90 hover:shadow-lg shadow-slate-200 dark:shadow-none flex items-center justify-center"
    title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
  >
    <i className={`fas ${isDark ? 'fa-sun text-amber-400' : 'fa-moon text-indigo-600'} text-lg`}></i>
  </button>
);

// --- Global Score Counter ---
const CoinCounter: React.FC<{ onEarnCoins: () => void }> = ({ onEarnCoins }) => {
  const [stats, setStats] = useState(getUserStats());
  useEffect(() => {
    const handleUpdate = () => setStats(getUserStats());
    window.addEventListener('stats-update', handleUpdate);
    return () => window.removeEventListener('stats-update', handleUpdate);
  }, []);

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-sm animate-in fade-in zoom-in">
        <i className="fas fa-coins text-amber-500 animate-pulse"></i>
        <span className="font-black text-amber-700 dark:text-amber-500 tabular-nums">{stats.coins}</span>
      </div>
      <button 
        onClick={onEarnCoins}
        className="group flex items-center gap-1.5 px-3 py-1 bg-indigo-600 rounded-full shadow-lg shadow-indigo-100 dark:shadow-none active:scale-95 transition-all animate-bounce"
      >
        <i className="fas fa-video text-[8px] text-white"></i>
        <span className="text-[8px] font-black text-white uppercase tracking-widest">Earn 20 Coins</span>
      </button>
    </div>
  );
};

// --- Home Screen ---
const HomeScreen: React.FC<{ 
  onStart: (type: ExamType, mode: SessionMode, subjects: string[]) => void,
  onBee: () => void,
  onEarnCoins: () => void,
  onShowLeaderboard: () => void,
  isDark: boolean,
  onThemeToggle: () => void
}> = ({ onStart, onBee, onEarnCoins, onShowLeaderboard, isDark, onThemeToggle }) => {
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(['eng']);
  const [examType, setExamType] = useState<ExamType>(ExamType.JAMB);

  const toggleSubject = (id: string) => {
    setSelectedSubjects(prev => 
      prev.includes(id) 
        ? prev.filter(s => s !== id) 
        : [...prev, id]
    );
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-10 pb-20 transition-colors duration-500">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <ThemeToggle isDark={isDark} onToggle={onThemeToggle} />
          <button 
            onClick={onShowLeaderboard}
            className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 transition-all active:scale-90 hover:shadow-lg shadow-amber-100 dark:shadow-none"
            title="Leaderboard"
          >
            <i className="fas fa-trophy text-lg"></i>
          </button>
          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">NaijaExam <span className="text-indigo-600">Pro</span></h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-xs">Elevate your JAMB & WAEC score.</p>
          </div>
        </div>
        <CoinCounter onEarnCoins={onEarnCoins} />
      </div>

      {/* Exam Type Selector */}
      <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl flex gap-1 shadow-inner border border-slate-200/50 dark:border-slate-700/50">
        {[ExamType.JAMB, ExamType.WAEC, ExamType.NECO].map(type => (
          <button
            key={type}
            onClick={() => setExamType(type)}
            className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
              examType === type 
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Multi-Subject Selection Area */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Select Your Subjects</h3>
          <span className="text-[10px] font-black text-slate-400 dark:text-slate-500">{selectedSubjects.length} Selected</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SUBJECTS.map(sub => {
            const isSelected = selectedSubjects.includes(sub.id);
            return (
              <button
                key={sub.id}
                onClick={() => toggleSubject(sub.id)}
                className={`flex flex-col items-center p-4 rounded-3xl border-2 transition-all group ${
                  isSelected 
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10 shadow-lg shadow-indigo-100 dark:shadow-none' 
                    : 'border-slate-50 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white mb-3 transition-transform ${sub.color} ${isSelected ? 'scale-110 shadow-lg' : 'opacity-80 group-hover:scale-105'}`}>
                  <i className={`fas ${sub.icon} text-xs`}></i>
                </div>
                <span className={`text-[10px] font-black text-center leading-tight uppercase tracking-tighter ${isSelected ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}>
                  {sub.name}
                </span>
                {isSelected && (
                  <div className="absolute top-2 right-2 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
                    <i className="fas fa-check text-white text-[6px]"></i>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bento Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <button 
          onClick={() => onStart(examType, SessionMode.BATTLE, selectedSubjects.length > 0 ? selectedSubjects : ['eng'])}
          className="md:col-span-2 group relative overflow-hidden p-8 bg-slate-900 rounded-[2.5rem] shadow-2xl shadow-indigo-100 dark:shadow-none text-left transition-all hover:scale-[1.01] active:scale-[0.98]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/40 via-purple-600/20 to-rose-600/40 opacity-50 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex justify-between items-start">
              <div className="p-4 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 text-white shadow-xl">
                <i className="fas fa-bolt-lightning text-2xl animate-pulse text-amber-400"></i>
              </div>
              <div className="flex flex-col items-end">
                <span className="bg-indigo-600 px-3 py-1.5 rounded-full text-[10px] font-black text-white uppercase tracking-widest shadow-lg">Win 50 Coins</span>
                <span className="text-[10px] text-indigo-200 font-bold mt-1">Entry Fee: 20 Coins</span>
              </div>
            </div>
            <div className="mt-12">
              <h3 className="text-3xl font-black text-white leading-tight">CBT Battle Arena</h3>
              <p className="text-indigo-200 font-medium mt-2 max-w-[280px]">Race against others in {selectedSubjects.length > 0 ? SUBJECTS.find(s => s.id === selectedSubjects[0])?.name : 'English'}. Win big!</p>
            </div>
          </div>
        </button>

        <button 
          onClick={onBee}
          className="md:col-span-2 group relative overflow-hidden p-8 bg-rose-600 rounded-[2.5rem] shadow-xl shadow-rose-100 dark:shadow-none text-left transition-all hover:scale-[1.01] active:scale-[0.98]"
        >
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex flex-col">
              <h3 className="text-3xl font-black text-white leading-tight italic">Naija Spelling Bee</h3>
              <p className="text-rose-100 font-medium mt-1">Listen and type to win coins!</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-white text-3xl">
              <i className="fas fa-microphone-lines"></i>
            </div>
          </div>
        </button>

        <button 
          disabled={selectedSubjects.length === 0}
          onClick={() => onStart(examType, SessionMode.STUDY, selectedSubjects)}
          className={`group p-8 rounded-[2.5rem] text-left transition-all relative overflow-hidden ${
            selectedSubjects.length > 0 
              ? 'bg-amber-400 hover:shadow-xl dark:shadow-none active:scale-95' 
              : 'bg-slate-100 dark:bg-slate-800 opacity-50 cursor-not-allowed'
          }`}
        >
          <div className="relative z-10">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-white shadow-sm transition-all ${selectedSubjects.length > 0 ? 'bg-white/20 backdrop-blur' : 'bg-slate-200 dark:bg-slate-700'}`}>
              <i className="fas fa-brain text-xl"></i>
            </div>
            <h3 className={`text-2xl font-black leading-tight ${selectedSubjects.length > 0 ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`}>Smart AI Study</h3>
            <p className={`text-sm font-bold mt-2 ${selectedSubjects.length > 0 ? 'text-amber-900/60' : 'text-slate-300 dark:text-slate-600'}`}>
              {selectedSubjects.length === 0 ? 'Select subjects first' : `Study with AI`}
            </p>
          </div>
        </button>

        <button 
          disabled={selectedSubjects.length === 0}
          onClick={() => onStart(examType, SessionMode.MOCK, selectedSubjects)}
          className={`group p-8 rounded-[2.5rem] text-left transition-all border ${
            selectedSubjects.length > 0 
              ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800 hover:shadow-xl dark:shadow-none active:scale-95' 
              : 'bg-slate-50 dark:bg-slate-800 border-transparent opacity-50 cursor-not-allowed'
          }`}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all shadow-sm ${selectedSubjects.length > 0 ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 dark:group-hover:bg-indigo-500 group-hover:text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
            <i className="fas fa-university text-xl"></i>
          </div>
          <h3 className={`text-2xl font-black leading-tight ${selectedSubjects.length > 0 ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'}`}>Full MOCK</h3>
          <p className={`text-sm font-bold mt-2 leading-tight ${selectedSubjects.length > 0 ? 'text-slate-400 dark:text-slate-500' : 'text-slate-300 dark:text-slate-600'}`}>Timed simulation mode</p>
        </button>
      </div>

      <NoteScanner />
      <Achievements />
      <OfflineManager />
      <AdBanner />
    </div>
  );
};

// --- Matchmaking Screen ---
const Matchmaking: React.FC<{ onMatched: (opponent: BattleOpponent) => void }> = ({ onMatched }) => {
  const [dots, setDots] = useState("");
  
  useEffect(() => {
    const interval = setInterval(() => setDots(d => d.length >= 3 ? "" : d + "."), 400);
    const timeout = setTimeout(() => onMatched(generateOpponent()), 3500);
    return () => { clearInterval(interval); clearTimeout(timeout); };
  }, [onMatched]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-8 text-center">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse"></div>
      </div>
      
      <div className="relative mb-16">
        <div className="w-40 h-40 border-[6px] border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
           <i className="fas fa-shield-halved text-5xl text-indigo-500 animate-bounce"></i>
        </div>
      </div>

      <h2 className="text-4xl font-black text-white tracking-tighter mb-4 italic uppercase">Matchmaking{dots}</h2>
      <div className="px-6 py-2 bg-indigo-900/30 border border-indigo-500/30 rounded-full inline-block">
        <p className="text-indigo-400 font-black text-[10px] uppercase tracking-widest">Searching Nigerian CBT Network</p>
      </div>
    </div>
  );
};

// --- Quiz Engine ---
const QuizEngine: React.FC<{ 
  session: ExamSession, 
  onFinish: (session: ExamSession) => void,
  isDarkTheme: boolean
}> = ({ session, onFinish, isDarkTheme }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const isBattle = session.sessionMode === SessionMode.BATTLE;
  const isStudyMode = session.sessionMode === SessionMode.STUDY || session.sessionMode === SessionMode.OFFLINE;
  
  const initialTime = isBattle ? 180 : (session.examType === ExamType.WAEC ? WAEC_TIME_LIMIT : JAMB_TIME_LIMIT);
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [answers, setAnswers] = useState<(number | null)[]>(session.userAnswers);
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [opponentProgress, setOpponentProgress] = useState(0);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      const allQs: Question[] = [];
      const qCount = isBattle ? 10 : isStudyMode ? 8 : 10; 
      for (const subId of session.subjects) {
        const subName = SUBJECTS.find(s => s.id === subId)?.name || 'General';
        const qs = await generateMockQuestions(subName, qCount);
        allQs.push(...qs);
      }
      setQuestions(allQs);
      setAnswers(new Array(allQs.length).fill(null));
      setLoading(false);
    };
    fetchQuestions();
  }, [session.subjects, isStudyMode, isBattle]);

  useEffect(() => {
    if (loading || isStudyMode) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });

      if (isBattle && Math.random() > 0.88) {
        setOpponentProgress(p => Math.min(questions.length, p + 1));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, isStudyMode, isBattle, questions.length]);

  const handleSubmit = () => {
    onFinish({ ...session, questions, userAnswers: answers, endTime: Date.now() });
  };

  const handleAnswer = (optionIdx: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIdx] = optionIdx;
    setAnswers(newAnswers);
  };

  if (loading) return (
     <div className="flex flex-col items-center justify-center min-h-[80vh] p-8 text-center space-y-8 animate-in fade-in duration-700">
        <div className="w-24 h-24 border-8 border-indigo-100 dark:border-slate-800 border-t-indigo-600 rounded-full animate-spin shadow-2xl shadow-indigo-100 dark:shadow-none"></div>
        <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tighter uppercase">Preparing Exam Paper</h3>
     </div>
  );

  const currentQ = questions[currentIdx];
  const userAnswer = answers[currentIdx];
  const timeProgress = (timeLeft / initialTime) * 100;
  const isTimeCritical = timeLeft < 60;

  // Background logic: Battle mode is always dark, otherwise follow theme
  const pageBgClass = (isBattle || isDarkTheme) ? 'bg-slate-950 text-white' : 'bg-[#fcfdfe] text-slate-900';
  const cardBgClass = (isBattle || isDarkTheme) ? 'bg-slate-900 border-white/5 text-white' : 'bg-white border-slate-100 text-slate-900';

  return (
    <div className={`min-h-screen ${pageBgClass} transition-colors duration-500`}>
      {!isStudyMode && (
        <div className="fixed top-0 left-0 right-0 z-[60] h-1.5 bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div 
            className={`h-full transition-all duration-1000 ease-linear ${isTimeCritical ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]' : 'bg-indigo-600'}`}
            style={{ width: `${timeProgress}%` }}
          ></div>
        </div>
      )}

      <div className="max-w-3xl mx-auto p-4 lg:p-10 pb-40">
        {!isStudyMode && !isBattle && (
          <div className="sticky top-20 z-40 mb-8 flex justify-center pointer-events-none">
            <div className={`pointer-events-auto px-6 py-3 rounded-2xl border-2 flex items-center gap-3 shadow-2xl backdrop-blur-xl transition-all duration-500 ${
              isTimeCritical 
                ? 'bg-rose-500 border-rose-400 text-white animate-pulse' 
                : 'bg-white/80 dark:bg-slate-800/80 border-indigo-100 dark:border-slate-700 text-indigo-700 dark:text-indigo-400'
            }`}>
              <i className={`fas ${isTimeCritical ? 'fa-hourglass-half' : 'fa-clock'} text-sm`}></i>
              <span className="text-xl font-black tabular-nums tracking-tight">
                {Math.floor(timeLeft / 60)}:{Math.floor(timeLeft % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>
        )}

        {isBattle && (
          <div className="mb-10 p-8 bg-slate-900 border border-white/5 rounded-[2.5rem] flex items-center justify-between shadow-2xl relative overflow-hidden group">
             <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white border-2 border-indigo-400 shadow-lg shadow-indigo-900/50">
                  <i className="fas fa-user-graduate"></i>
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-1">YOU</div>
                  <div className="text-xl font-black text-white">{answers.filter(a => a !== null).length}/{questions.length}</div>
                </div>
             </div>
             
             <div className="flex flex-col items-center relative">
                <div className={`text-4xl font-black tabular-nums tracking-tighter ${isTimeCritical ? 'text-rose-500 animate-pulse' : 'text-white'}`}>
                  {Math.floor(timeLeft / 60)}:{Math.floor(timeLeft % 60).toString().padStart(2, '0')}
                </div>
             </div>

             <div className="flex items-center gap-5 text-right">
                <div>
                  <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">OPPONENT</div>
                  <div className="text-xl font-black text-white">{opponentProgress}/{questions.length}</div>
                </div>
                <div className="w-14 h-14 bg-slate-800 rounded-2xl overflow-hidden border-2 border-slate-700 shadow-lg group-hover:scale-105 transition-transform">
                  <img src={session.opponent?.avatar} className="w-full h-full object-cover" alt="Opponent" />
                </div>
             </div>
          </div>
        )}

        <div className={`rounded-[3rem] border p-8 sm:p-14 shadow-sm animate-in zoom-in-95 duration-500 ${cardBgClass}`}>
          <div className="flex items-center justify-between mb-10">
            <span className={`px-5 py-2 text-[10px] font-black tracking-widest uppercase rounded-full border ${
              isBattle ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' : 
              isStudyMode ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-500 border-amber-100 dark:border-amber-500/20' : 
              'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-100 dark:border-indigo-500/20'
            }`}>
              {currentQ.subject}
            </span>
            <div className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Q. {currentIdx + 1} of {questions.length}</div>
          </div>
          
          <h2 className="text-2xl sm:text-3xl font-bold leading-tight mb-14">{currentQ.text}</h2>

          <div className="grid grid-cols-1 gap-4">
            {currentQ.options.map((option, i) => {
              const isSelected = userAnswer === i;
              let btnStyles = (isBattle || isDarkTheme) 
                ? "border-slate-800 bg-slate-950 text-slate-400" 
                : "border-slate-100 bg-slate-50 hover:border-indigo-300";

              if (isSelected) {
                btnStyles = isBattle 
                  ? "border-rose-500 bg-rose-500 text-white" 
                  : "border-indigo-600 bg-indigo-600 text-white shadow-xl shadow-indigo-100 dark:shadow-none";
              }

              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  className={`group w-full text-left p-6 rounded-[2rem] border-2 transition-all active:scale-[0.98] flex items-center gap-6 ${btnStyles}`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm font-black border-2 shrink-0 ${isSelected ? 'bg-white text-indigo-600 border-transparent' : 'bg-transparent text-slate-400 dark:text-slate-600 border-slate-700/50'}`}>
                    {String.fromCharCode(65 + i)}
                  </div>
                  <span className="flex-1 font-bold text-lg leading-snug">{option}</span>
                </button>
              );
            })}
          </div>

          {(isStudyMode || (isBattle && answers[currentIdx] !== null)) && (
            <AITutor 
              question={currentQ.text} 
              correctAnswer={currentQ.options[currentQ.correctIndex]}
              userAnswer={userAnswer !== null ? currentQ.options[userAnswer] : undefined}
              options={currentQ.options}
            />
          )}
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-8 flex items-center justify-center z-40">
          <div className="max-w-3xl w-full flex gap-5 pointer-events-auto">
            <button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(prev => prev - 1)}
              className={`flex-1 py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl dark:shadow-none transition-all active:scale-95 ${
                (isBattle || isDarkTheme) ? 'bg-slate-900 text-slate-500 border border-white/5' : 'bg-white text-slate-500 border border-slate-200'
              }`}
            >
              Back
            </button>
            <button
              onClick={() => {
                if (currentIdx < questions.length - 1) setCurrentIdx(prev => prev + 1);
                else handleSubmit();
              }}
              className={`flex-[3] py-5 rounded-[2rem] font-black text-lg shadow-2xl dark:shadow-none transition-all active:scale-95 flex items-center justify-center gap-3 ${
                isBattle ? 'bg-rose-500 text-white shadow-rose-900/50' : 'bg-indigo-600 text-white shadow-indigo-100 dark:shadow-none'
              }`}
            >
              {currentIdx < questions.length - 1 ? 'Next Question' : 'Complete Exam'}
              <i className="fas fa-arrow-right text-xs"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [session, setSession] = useState<ExamSession | null>(null);
  const [matchmaking, setMatchmaking] = useState(false);
  const [showBee, setShowBee] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [showRewarded, setShowRewarded] = useState(false);
  const [pendingSession, setPendingSession] = useState<ExamSession | null>(null);
  const [finalResult, setFinalResult] = useState<ExamSession | null>(null);
  
  // Theme logic
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  const handleStart = (type: ExamType, mode: SessionMode, subjects: string[]) => {
    if (mode === SessionMode.BATTLE) {
      if (deductCoins(20)) {
        setMatchmaking(true);
      } else {
        alert("Not enough coins! Earn more by watching a short ad.");
      }
    } else {
      setSession({
        examType: type,
        sessionMode: mode,
        subjects: subjects.length > 0 ? subjects : ['eng'],
        questions: [],
        userAnswers: [],
        startTime: Date.now()
      });
    }
  };

  const handleMatched = (opponent: BattleOpponent) => {
    setMatchmaking(false);
    setSession({
      examType: ExamType.JAMB,
      sessionMode: SessionMode.BATTLE,
      subjects: ['eng'],
      questions: [],
      userAnswers: [],
      startTime: Date.now(),
      opponent
    });
  };

  const handleFinish = (finalSession: ExamSession) => {
    if (AD_CONFIG.enabled) {
      setPendingSession(finalSession);
      setShowInterstitial(true);
    } else {
      processResult(finalSession);
    }
  };

  const processResult = (finalSession: ExamSession) => {
    const correctCount = finalSession.userAnswers.filter((a, i) => a === finalSession.questions[i]?.correctIndex).length;
    const stats = getUserStats();
    const isWin = finalSession.sessionMode === SessionMode.BATTLE ? correctCount > 5 : false; 
    
    updateUserStats({
      totalCorrect: stats.totalCorrect + correctCount,
      wins: stats.wins + (isWin ? 1 : 0),
      losses: stats.losses + (finalSession.sessionMode === SessionMode.BATTLE && !isWin ? 1 : 0),
      streak: isWin ? stats.streak + 1 : 0
    });

    if (isWin) addCoins(50);
    checkAchievements();
    
    // Set final result to show the Result View
    setFinalResult(finalSession);
    setSession(null);
    setPendingSession(null);
  };

  if (showInterstitial && pendingSession) {
    return (
      <InterstitialAd 
        onDismiss={() => {
          setShowInterstitial(false);
          processResult(pendingSession);
        }} 
      />
    );
  }

  if (showRewarded) {
    return (
      <RewardedAd 
        onReward={() => {
          addCoins(20);
          setShowRewarded(false);
        }}
        onCancel={() => setShowRewarded(false)}
      />
    );
  }

  if (matchmaking) return <Matchmaking onMatched={handleMatched} />;
  if (showBee) return <SpellingBee onClose={() => setShowBee(false)} />;
  if (showLeaderboard) return <Leaderboard onClose={() => setShowLeaderboard(false)} />;
  if (finalResult) return <ResultView session={finalResult} onClose={() => setFinalResult(null)} />;
  if (session) return <QuizEngine session={session} onFinish={handleFinish} isDarkTheme={isDark} />;

  return (
    <HomeScreen 
      onStart={handleStart} 
      onBee={() => setShowBee(true)} 
      onEarnCoins={() => setShowRewarded(true)}
      onShowLeaderboard={() => setShowLeaderboard(true)}
      isDark={isDark}
      onThemeToggle={toggleTheme}
    />
  );
};

const Main = () => (
  <HashRouter>
    <Routes>
      <Route path="/" element={<App />} />
    </Routes>
  </HashRouter>
);

export default Main;
