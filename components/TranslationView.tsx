import React, { useState, useRef } from 'react';
import { SUPPORTED_LANGUAGES, TranslationHistoryItem } from '../types';
import { translateContent } from '../services/geminiService';
import { HistoryList } from './HistoryList';
import { ArrowRightLeft, UploadCloud, FileText, PaperLensLogo, ChevronDown, X } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

export const TranslationView: React.FC = () => {
  const { t } = useLanguage();
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [isSourceOpen, setIsSourceOpen] = useState(false);
  const [isTargetOpen, setIsTargetOpen] = useState(false);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const clearSelectedFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleTranslate = async () => {
    if (!selectedFile) return;

    const historyId = Date.now().toString();
    const newItem: TranslationHistoryItem = {
      id: historyId,
      fileName: selectedFile.name,
      originalLanguage: SUPPORTED_LANGUAGES.find(l => l.code === sourceLang)?.name || sourceLang,
      targetLanguage: SUPPORTED_LANGUAGES.find(l => l.code === targetLang)?.name || targetLang,
      timestamp: Date.now(),
      status: 'processing',
      fileType: selectedFile.type
    };

    setHistory(prev => [newItem, ...prev]);
    setIsProcessing(true);

    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            const base64 = result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(selectedFile);
      });

      const translatedText = await translateContent(
        base64Data, 
        selectedFile.type, 
        newItem.originalLanguage, 
        newItem.targetLanguage
      );

      setHistory(prev => prev.map(item => 
        item.id === historyId 
          ? { ...item, status: 'completed', resultText: translatedText } 
          : item
      ));

      setSelectedFile(null);

    } catch (error) {
      console.error(error);
      setHistory(prev => prev.map(item => 
        item.id === historyId 
          ? { ...item, status: 'failed' } 
          : item
      ));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleDownload = (item: TranslationHistoryItem) => {
    if (!item.resultText) return;
    const blob = new Blob([item.resultText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translated_${item.fileName}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getLangName = (code: string) => SUPPORTED_LANGUAGES.find(l => l.code === code)?.name;

  return (
    <div className="flex flex-col h-full max-w-xl mx-auto px-6 pt-12 pb-24">
      
      {/* Integrated Logo Header - Centered & Premium */}
      <div className="flex flex-col items-center justify-center mb-12 text-center animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="w-16 h-16 bg-white text-black flex items-center justify-center rounded-2xl shadow-[0_0_30px_rgba(255,255,255,0.25)] mb-6">
            <PaperLensLogo className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-light tracking-[0.15em] text-white uppercase leading-none mb-3">{t.appTitle}</h1>
        <div className="h-px w-12 bg-neutral-800 my-2"></div>
        <p className="text-[10px] text-neutral-400 uppercase tracking-[0.4em]">{t.subtitle}</p>
      </div>

      {/* Language Selectors */}
      <div className="flex items-center justify-between gap-4 mb-10 bg-[#0a0a0a] border border-white/5 rounded-2xl p-2">
        
        {/* Source */}
        <div className="relative flex-1">
             <button 
                onClick={() => { setIsSourceOpen(!isSourceOpen); setIsTargetOpen(false); }}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-white/5 transition-colors group"
             >
                <div className="flex flex-col items-start">
                    <span className="text-[10px] text-neutral-500 uppercase tracking-wider mb-1">{t.from}</span>
                    <span className="text-base font-light text-white tracking-wide">{getLangName(sourceLang)}</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-neutral-600 group-hover:text-white transition-colors ${isSourceOpen ? 'rotate-180' : ''}`} />
             </button>
             {isSourceOpen && (
               <>
               <div className="fixed inset-0 z-40" onClick={() => setIsSourceOpen(false)}></div>
               <div className="absolute top-full left-0 right-0 mt-2 bg-[#111] border border-white/10 rounded-xl z-50 p-1 shadow-[0_20px_50px_rgba(0,0,0,0.9)] max-h-60 overflow-y-auto">
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <button key={lang.code} onClick={() => { setSourceLang(lang.code); setIsSourceOpen(false); }} 
                      className="w-full text-left px-4 py-3 text-sm text-neutral-400 hover:bg-white/10 hover:text-white transition-colors rounded-lg">
                      {lang.name}
                    </button>
                  ))}
               </div>
               </>
             )}
        </div>

        {/* Swap */}
        <button onClick={swapLanguages} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors border border-white/5">
            <ArrowRightLeft className="w-5 h-5" />
        </button>

        {/* Target */}
        <div className="relative flex-1">
             <button 
                onClick={() => { setIsTargetOpen(!isTargetOpen); setIsSourceOpen(false); }}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-white/5 transition-colors group"
             >
                <div className="flex flex-col items-start">
                    <span className="text-[10px] text-neutral-500 uppercase tracking-wider mb-1">{t.to}</span>
                    <span className="text-base font-light text-white tracking-wide">{getLangName(targetLang)}</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-neutral-600 group-hover:text-white transition-colors ${isTargetOpen ? 'rotate-180' : ''}`} />
             </button>
             {isTargetOpen && (
               <>
               <div className="fixed inset-0 z-40" onClick={() => setIsTargetOpen(false)}></div>
               <div className="absolute top-full left-0 right-0 mt-2 bg-[#111] border border-white/10 rounded-xl z-50 p-1 shadow-[0_20px_50px_rgba(0,0,0,0.9)] max-h-60 overflow-y-auto">
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <button key={lang.code} onClick={() => { setTargetLang(lang.code); setIsTargetOpen(false); }} 
                      className="w-full text-left px-4 py-3 text-sm text-neutral-400 hover:bg-white/10 hover:text-white transition-colors rounded-lg">
                      {lang.name}
                    </button>
                  ))}
               </div>
               </>
             )}
        </div>
      </div>

      {/* The Monolith Box */}
      <div 
        onClick={() => !isProcessing && !selectedFile && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative w-full aspect-[4/3] mb-10
          flex flex-col items-center justify-center
          transition-all duration-700
          ${!selectedFile ? 'cursor-pointer' : ''}
          bg-[#050505]
          overflow-hidden
          ${isProcessing ? 'border-gradient' : ''}
        `}
      >
        {/* Border / Frame */}
        <div className={`absolute inset-0 border transition-all duration-500 ${isDragging ? 'border-white border-dashed bg-white/5' : 'border-neutral-800'}`}></div>

        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} />
        
        {isProcessing ? (
          <div className="z-10 flex flex-col items-center relative">
             <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent mb-6 shadow-[0_0_15px_white]"></div>
             <span className="text-xs uppercase tracking-[0.3em] text-white font-medium animate-pulse">{t.processing}</span>
             <div className="absolute -inset-20 bg-white/5 blur-3xl rounded-full animate-pulse-slow"></div>
          </div>
        ) : selectedFile ? (
          <div className="z-10 w-full h-full flex flex-col items-center justify-center p-8 animate-in fade-in zoom-in-95 duration-500">
             <button onClick={clearSelectedFile} className="absolute top-4 right-4 p-2 text-neutral-600 hover:text-white transition-colors z-20">
                <X className="w-6 h-6" />
             </button>
             
             <div className="mb-6 p-4 bg-[#111] rounded-2xl border border-white/10 shadow-2xl">
                <FileText className="w-10 h-10 text-white" />
             </div>
             
             <h3 className="text-white text-lg font-light tracking-wide mb-2 text-center max-w-[240px] truncate">{selectedFile.name}</h3>
             <p className="text-neutral-500 text-xs uppercase tracking-widest mb-8">
               {(selectedFile.size / 1024).toFixed(1)} KB
             </p>

             <button 
                onClick={(e) => { e.stopPropagation(); handleTranslate(); }}
                className="group relative px-10 py-4 bg-white hover:bg-neutral-200 text-black transition-all duration-300 shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_50px_rgba(255,255,255,0.5)] rounded-full overflow-hidden"
             >
                <span className="relative z-10 text-xs font-bold tracking-[0.25em] uppercase">{t.initTranslate}</span>
             </button>
          </div>
        ) : (
          <div className="z-10 flex flex-col items-center group w-full h-full justify-center">
            <div className="mb-6 p-6 rounded-full border border-neutral-800 group-hover:border-white/30 group-hover:bg-white/5 transition-all duration-500">
              <UploadCloud className="w-10 h-10 text-neutral-600 group-hover:text-white transition-colors duration-500" />
            </div>
            <p className="text-white text-sm font-medium tracking-[0.2em] uppercase mb-2 group-hover:scale-105 transition-transform">{t.uploadDoc}</p>
            <p className="text-neutral-600 text-xs tracking-widest group-hover:text-neutral-400 transition-colors">{t.dragDrop}</p>
          </div>
        )}
      </div>

      {/* History List */}
      <div className="w-full">
         <div className="flex items-center gap-4 mb-6">
            <div className="h-px bg-neutral-800 flex-1"></div>
            <span className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.3em]">{t.historyLog}</span>
            <div className="h-px bg-neutral-800 flex-1"></div>
         </div>
         <HistoryList 
            history={history} 
            onDelete={handleDelete}
            onDownload={handleDownload}
         />
      </div>
    </div>
  );
};