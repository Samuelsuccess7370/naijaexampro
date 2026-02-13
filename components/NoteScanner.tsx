
import React, { useState, useRef } from 'react';
import { analyzeNoteImage } from '../services/geminiService';
import AIChatTutor from './AIChatTutor';

const NoteScanner: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      setImage(reader.result as string);
      processImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async (base64: string) => {
    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeNoteImage(base64);
      setResult(data);
    } catch (err) {
      alert("Oga, something went wrong with the scan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Smart Study Tools</h3>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm overflow-hidden relative group">
        {!image ? (
          <div className="flex flex-col items-center text-center py-6">
            <div className="w-20 h-20 bg-teal-50 rounded-[2rem] flex items-center justify-center text-teal-600 mb-6 group-hover:scale-110 transition-transform shadow-sm">
              <i className="fas fa-camera-rotate text-3xl"></i>
            </div>
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">Snap Your Notes</h4>
            <p className="text-sm text-slate-400 font-medium mt-2 max-w-[200px]">
              Instantly digitize your handwritten notes and get AI summaries.
            </p>
            
            <div className="mt-8 flex gap-3 w-full">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-4 bg-teal-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-teal-100 flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <i className="fas fa-camera"></i>
                Take Photo
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <i className="fas fa-upload"></i>
                Upload
              </button>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              capture="environment" 
              onChange={handleFileChange} 
            />
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="relative rounded-3xl overflow-hidden border border-slate-100 h-48 bg-slate-50">
              <img src={image} className="w-full h-full object-cover opacity-60" alt="Scanned Note" />
              {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-teal-900/40 backdrop-blur-sm">
                  <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
                  <p className="text-white text-[10px] font-black uppercase tracking-[0.3em]">AI is Reading...</p>
                  {/* Scanner Effect Line */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-teal-400/80 shadow-[0_0_15px_rgba(45,212,191,1)] animate-[scan_2s_infinite]"></div>
                </div>
              )}
              {!loading && (
                <button 
                  onClick={reset}
                  className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur text-slate-600 rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-all"
                >
                  <i className="fas fa-redo"></i>
                </button>
              )}
            </div>

            {result && (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                <div className="bg-teal-50/50 rounded-3xl p-6 border border-teal-100">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-black text-teal-600 uppercase tracking-widest bg-white px-2 py-1 rounded border border-teal-100">Smart Summary</span>
                  </div>
                  <p className="text-sm text-teal-900 font-medium leading-relaxed">
                    {result.summary}
                  </p>
                </div>

                <div>
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Related Syllabus Topics</h5>
                  <div className="flex flex-wrap gap-2">
                    {result.syllabusTopics.map((topic: string, i: number) => (
                      <span key={i} className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-600">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    onClick={() => setIsChatOpen(true)}
                    className="w-full py-4 bg-teal-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-teal-100 flex items-center justify-center gap-3 active:scale-95 transition-all"
                  >
                    <i className="fas fa-comments"></i>
                    Discuss these Notes
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {isChatOpen && result && (
        <AIChatTutor 
          initialContext={`The student just scanned their notes. 
            Transcription: ${result.transcription}
            Subject: ${result.subjectGuess || 'General'}
            Summary: ${result.summary}`} 
          onClose={() => setIsChatOpen(false)} 
        />
      )}

      <style>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default NoteScanner;
