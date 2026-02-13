
import React, { useEffect, useState } from 'react';
import { LeaderboardEntry } from '../types';
import { getLeaderboardData } from '../services/userService';

interface LeaderboardProps {
  onClose: () => void;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ onClose }) => {
  const [data, setData] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    setData(getLeaderboardData());
  }, []);

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0: return <i className="fas fa-crown text-amber-400"></i>;
      case 1: return <i className="fas fa-medal text-slate-300"></i>;
      case 2: return <i className="fas fa-medal text-amber-600"></i>;
      default: return <span className="text-slate-400 font-black text-xs">{index + 1}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#fcfdfe] dark:bg-slate-950 flex flex-col animate-in fade-in duration-300">
      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 glass dark:bg-slate-900/80 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-200 dark:shadow-none">
            <i className="fas fa-trophy text-xl"></i>
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">Naija Leaderboard</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Top Nigerian Students</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-90"
        >
          <i className="fas fa-times"></i>
        </button>
      </div>

      {/* Podium (Top 3) */}
      <div className="px-6 pt-10 pb-6 flex items-end justify-center gap-4 sm:gap-8 shrink-0 bg-gradient-to-b from-indigo-50/50 to-transparent dark:from-indigo-950/20">
        {/* 2nd Place */}
        {data[1] && (
          <div className="flex flex-col items-center gap-3 animate-in slide-in-from-bottom-8 duration-700 delay-100">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-slate-300 overflow-hidden shadow-xl">
                <img src={data[1].avatar} alt={data[1].name} className="w-full h-full object-cover bg-slate-100" />
              </div>
              <div className="absolute -bottom-2 -right-1 w-7 h-7 bg-slate-300 rounded-full flex items-center justify-center text-xs text-slate-700 font-black border-2 border-white dark:border-slate-950">2</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] font-black text-slate-800 dark:text-slate-100 max-w-[80px] truncate">{data[1].name}</div>
              <div className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{data[1].wins} Wins</div>
            </div>
          </div>
        )}

        {/* 1st Place */}
        {data[0] && (
          <div className="flex flex-col items-center gap-3 animate-in slide-in-from-bottom-12 duration-700">
            <div className="relative">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                <i className="fas fa-crown text-amber-400 text-2xl animate-bounce"></i>
              </div>
              <div className="w-24 h-24 rounded-full border-4 border-amber-400 overflow-hidden shadow-2xl shadow-amber-200 dark:shadow-none">
                <img src={data[0].avatar} alt={data[0].name} className="w-full h-full object-cover bg-slate-100" />
              </div>
              <div className="absolute -bottom-2 -right-1 w-9 h-9 bg-amber-400 rounded-full flex items-center justify-center text-sm text-amber-900 font-black border-2 border-white dark:border-slate-950">1</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-black text-slate-900 dark:text-white max-w-[100px] truncate">{data[0].name}</div>
              <div className="text-[10px] font-black text-amber-600 uppercase tracking-widest">{data[0].wins} Wins</div>
            </div>
          </div>
        )}

        {/* 3rd Place */}
        {data[2] && (
          <div className="flex flex-col items-center gap-3 animate-in slide-in-from-bottom-8 duration-700 delay-200">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-amber-700 overflow-hidden shadow-xl">
                <img src={data[2].avatar} alt={data[2].name} className="w-full h-full object-cover bg-slate-100" />
              </div>
              <div className="absolute -bottom-2 -right-1 w-7 h-7 bg-amber-700 rounded-full flex items-center justify-center text-xs text-white font-black border-2 border-white dark:border-slate-950">3</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] font-black text-slate-800 dark:text-slate-100 max-w-[80px] truncate">{data[2].name}</div>
              <div className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{data[2].wins} Wins</div>
            </div>
          </div>
        )}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        <div className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em] mb-4">Rankings List</div>
        {data.slice(3).map((user, idx) => (
          <div 
            key={idx}
            className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm animate-in fade-in slide-in-from-left-4 duration-500"
            style={{ animationDelay: `${(idx + 1) * 100}ms` }}
          >
            <div className="w-6 text-center font-black text-slate-300 dark:text-slate-700">
              {idx + 4}
            </div>
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 leading-none mb-1">{user.name}</h4>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{user.school}</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-black text-indigo-600 dark:text-indigo-400">{user.wins}</div>
              <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Wins</div>
            </div>
          </div>
        ))}
      </div>

      {/* User Rank Simulation */}
      <div className="p-6 bg-slate-900 text-white shrink-0 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white border border-indigo-400/30">
                <i className="fas fa-user"></i>
             </div>
             <div>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Your Current Rank</p>
                <h4 className="text-lg font-black tracking-tight">#2,481 <span className="text-xs font-medium text-slate-500 ml-2">in Nigeria</span></h4>
             </div>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Next Reward</p>
             <p className="text-xs font-bold text-amber-400 flex items-center gap-1 justify-end">
               <i className="fas fa-coins text-[8px]"></i>
               +100 at Top 1000
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
