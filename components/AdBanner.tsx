
import React from 'react';
import { AD_CONFIG } from '../constants';

interface AdBannerProps {
  position?: 'top' | 'bottom' | 'inline';
}

const AdBanner: React.FC<AdBannerProps> = ({ position = 'inline' }) => {
  if (!AD_CONFIG.enabled) return null;

  return (
    <div 
      className={`w-full bg-slate-50 border border-slate-100 rounded-2xl my-6 relative overflow-hidden flex flex-col items-center justify-center min-h-[100px] transition-all hover:bg-slate-100/50 ${
        position === 'bottom' ? 'fixed bottom-4 left-4 right-4 z-50 max-w-2xl mx-auto shadow-2xl bg-white/90 backdrop-blur' : ''
      }`}
    >
      <div className="absolute top-2 left-2 flex items-center gap-1.5">
        <span className="text-[7px] uppercase font-black text-slate-400 border border-slate-200 px-1 rounded bg-white">Ad</span>
        <span className="text-[7px] font-bold text-slate-300 tracking-widest uppercase">Sponsored</span>
      </div>
      
      {/* Simulated Banner Content */}
      <div className="flex items-center gap-4 px-6 py-4">
        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
          <i className="fas fa-crown text-xl text-amber-300"></i>
        </div>
        <div className="text-left">
          <h4 className="font-black text-xs text-slate-800 tracking-tight">Support NaijaExam Pro</h4>
          <p className="text-[10px] text-slate-500 font-medium">Click to remove all ads and support our work!</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black py-2 px-4 rounded-xl transition-all shadow-md active:scale-95 ml-auto">
          GO PRO
        </button>
      </div>

      {/* Internal metadata for AdMob/AdSense bridge */}
      <div className="hidden" data-ad-unit={AD_CONFIG.bannerId}></div>
    </div>
  );
};

export default AdBanner;
