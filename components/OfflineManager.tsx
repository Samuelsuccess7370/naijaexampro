
import React, { useState, useEffect } from 'react';
import { SUBJECTS } from '../constants';
import { generateMockQuestions } from '../services/geminiService';
import { saveOfflineQuestions, getDownloadedSubjectIds, clearOfflineData } from '../services/offlineService';

type DownloadStatus = 'idle' | 'loading' | 'success' | 'error';

const OfflineManager: React.FC = () => {
  const [statusMap, setStatusMap] = useState<Record<string, DownloadStatus>>({});
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);

  useEffect(() => {
    const downloadedIds = getDownloadedSubjectIds();
    const initialMap: Record<string, DownloadStatus> = {};
    SUBJECTS.forEach(sub => {
      initialMap[sub.id] = downloadedIds.includes(sub.id) ? 'success' : 'idle';
    });
    setStatusMap(initialMap);
  }, []);

  const downloadSubject = async (subjectId: string) => {
    const subject = SUBJECTS.find(s => s.id === subjectId);
    if (!subject) return;

    setStatusMap(prev => ({ ...prev, [subjectId]: 'loading' }));
    try {
      // Fetch 20 high-quality questions per subject for offline use
      const questions = await generateMockQuestions(subject.name, 20);
      if (questions && questions.length > 0) {
        saveOfflineQuestions(subjectId, questions);
        setStatusMap(prev => ({ ...prev, [subjectId]: 'success' }));
      } else {
        throw new Error("No questions returned");
      }
    } catch (error) {
      console.error(`Download failed for ${subject.name}`, error);
      setStatusMap(prev => ({ ...prev, [subjectId]: 'error' }));
    }
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    setOverallProgress(0);
    
    const pendingSubjects = SUBJECTS.filter(s => statusMap[s.id] !== 'success');
    
    for (let i = 0; i < pendingSubjects.length; i++) {
      const sub = pendingSubjects[i];
      await downloadSubject(sub.id);
      setOverallProgress(Math.round(((i + 1) / pendingSubjects.length) * 100));
    }
    
    setDownloadingAll(false);
  };

  const handleClear = () => {
    if (window.confirm("Delete all offline questions? This cannot be undone.")) {
      clearOfflineData();
      const resetMap: Record<string, DownloadStatus> = {};
      SUBJECTS.forEach(sub => resetMap[sub.id] = 'idle');
      setStatusMap(resetMap);
    }
  };

  const downloadedCount = Object.values(statusMap).filter(s => s === 'success').length;

  return (
    <div className="bg-white border border-slate-100 rounded-[2.5rem] p-6 sm:p-8 shadow-sm space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex gap-5">
          <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-200">
            <i className="fas fa-box-archive text-xl"></i>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Library Manager</h3>
            <p className="text-sm text-slate-400 font-medium">Manage your offline study materials</p>
          </div>
        </div>
        {downloadedCount > 0 && !downloadingAll && (
          <button 
            onClick={handleClear} 
            className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all active:scale-90"
            title="Clear all downloads"
          >
            <i className="fas fa-trash-can text-sm"></i>
          </button>
        )}
      </div>

      {/* Global Progress for Bulk Download */}
      {downloadingAll && (
        <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-indigo-600">
            <span>Synchronizing Library...</span>
            <span>{overallProgress}%</span>
          </div>
          <div className="w-full h-2 bg-indigo-50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-600 transition-all duration-500 ease-out"
              style={{ width: `${overallProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SUBJECTS.map(sub => {
          const status = statusMap[sub.id] || 'idle';
          return (
            <div 
              key={sub.id} 
              className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                status === 'success' 
                  ? 'bg-emerald-50/30 border-emerald-100' 
                  : status === 'loading'
                  ? 'bg-indigo-50/30 border-indigo-100'
                  : 'bg-slate-50 border-slate-50 hover:border-slate-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${sub.color} shadow-sm group-hover:scale-110 transition-transform`}>
                  <i className={`fas ${sub.icon} text-xs`}></i>
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-black text-slate-800">{sub.name}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                    {status === 'success' ? 'Stored Offline' : status === 'loading' ? 'Downloading...' : 'Available'}
                  </p>
                </div>
              </div>

              {status === 'success' ? (
                <div className="w-8 h-8 bg-emerald-500 text-white rounded-lg flex items-center justify-center animate-in zoom-in">
                  <i className="fas fa-check text-[10px]"></i>
                </div>
              ) : status === 'loading' ? (
                <div className="w-8 h-8 flex items-center justify-center text-indigo-600">
                  <i className="fas fa-circle-notch fa-spin"></i>
                </div>
              ) : (
                <button 
                  onClick={() => downloadSubject(sub.id)}
                  disabled={downloadingAll}
                  className="w-8 h-8 bg-white border border-slate-200 text-slate-400 rounded-lg flex items-center justify-center hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all active:scale-90 shadow-sm disabled:opacity-30"
                >
                  <i className="fas fa-cloud-arrow-down text-[10px]"></i>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="pt-2">
        {downloadedCount < SUBJECTS.length ? (
          <button 
            onClick={handleDownloadAll}
            disabled={downloadingAll}
            className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 group"
          >
            <i className={`fas ${downloadingAll ? 'fa-sync fa-spin' : 'fa-download'} group-hover:-translate-y-0.5 transition-transform`}></i>
            {downloadingAll ? 'Downloading Library...' : `Download All Subjects (${SUBJECTS.length - downloadedCount} left)`}
          </button>
        ) : (
          <div className="w-full py-5 bg-emerald-50 text-emerald-700 font-black rounded-2xl border-2 border-dashed border-emerald-200 flex items-center justify-center gap-3">
            <i className="fas fa-check-double"></i>
            Full Offline Library Synchronized
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2">
        <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Persistence Enabled (LocalStorage)</p>
      </div>
    </div>
  );
};

export default OfflineManager;
