
import React from 'react';
import { ACHIEVEMENTS } from '../constants';
import { getUserStats } from '../services/userService';

const Achievements: React.FC = () => {
  const stats = getUserStats();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Honor Badges</h3>
        <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100">
          {stats.achievements.length} / {ACHIEVEMENTS.length}
        </span>
      </div>
      
      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map(badge => {
            const isEarned = stats.achievements.includes(badge.id);
            return (
              <div 
                key={badge.id} 
                className={`flex flex-col items-center p-4 rounded-3xl border-2 transition-all relative group ${
                  isEarned ? 'bg-slate-50 border-slate-100 hover:scale-105 shadow-sm' : 'bg-white border-slate-50 opacity-40 grayscale'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg mb-3 ${badge.color}`}>
                  <i className={`fas ${badge.icon} text-lg`}></i>
                </div>
                <h4 className="text-[10px] font-black text-slate-800 text-center leading-tight mb-1 uppercase tracking-tighter">
                  {badge.title}
                </h4>
                
                {/* Tooltip on hover */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] font-bold py-2 px-3 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
                  {badge.description}
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45"></div>
                </div>

                {isEarned && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                    <i className="fas fa-check text-white text-[8px]"></i>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Achievements;
