import React, { useState, useRef } from 'react';
import { summarizeContent } from '../services/geminiService';
import { SummaryMode } from '../types';
import { PaperLensLogo, UploadCloud, X, FileText, Sparkles, Plus, Copy, CheckCircle } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface FileItem {
  file: File;
  id: string;
}

// --- Luxury Text Renderer Component ---
const PremiumTextRenderer: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;

  // Split by newlines to handle blocks
  const lines = text.split('\n');

  return (
    <div className="space-y-4">
      {lines.map((line, index) => {
        const key = index;
        const trimmed = line.trim();

        if (!trimmed) return <div key={key} className="h-2" />; // Spacer

        // 1. Headers (##)
        if (trimmed.startsWith('## ')) {
          return (
            <div key={key} className="pt-8 pb-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-white border-l-2 border-white pl-4 rtl:border-l-0 rtl:border-r-2 rtl:pl-0 rtl:pr-4">
                {trimmed.replace(/^##\s+/, '')}
              </h2>
            </div>
          );
        }

        // 2. Headers (### or #) treated as subtitles
        if (trimmed.startsWith('# ') || trimmed.startsWith('### ')) {
          return (
             <h3 key={key} className="text-white font-medium text-lg mt-6 mb-2 tracking-wide">
                {trimmed.replace(/^[#]+\s+/, '')}
             </h3>
          );
        }

        // 3. Horizontal Rule
        if (trimmed === '---' || trimmed === '***') {
          return <div key={key} className="my-8 h-px bg-gradient-to-r from-transparent via-neutral-800 to-transparent" />;
        }

        // 4. List Items
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const content = trimmed.replace(/^[-*]\s+/, '');
          return (
            <div key={key} className="flex items-start gap-4 mb-3 pl-2 group">
              <div className="mt-2.5 w-1 h-1 bg-neutral-600 rotate-45 group-hover:bg-white transition-colors duration-500 shrink-0"></div>
              <p className="text-sm leading-relaxed text-neutral-400 font-light">
                 <FormattedText content={content} />
              </p>
            </div>
          );
        }

        // 5. Standard Paragraphs
        return (
          <p key={key} className="text-sm leading-8 text-neutral-400 font-light tracking-wide mb-4">
            <FormattedText content={trimmed} />
          </p>
        );
      })}
    </div>
  );
};

// Sub-component to handle inline **bolding** and *italics*
const FormattedText: React.FC<{ content: string }> = ({ content }) => {
  // Regex to split by **bold** text
  const parts = content.split(/(\*\*.*?\*\*)/g);
  
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <span key={i} className="text-white font-medium">
              {part.slice(2, -2)}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
};
// --------------------------------------

export const SummarizeView: React.FC = () => {
  const { t } = useLanguage();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [mode, setMode] = useState<SummaryMode>('full');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const MODES: { id: SummaryMode; label: string }[] = [
    { id: 'full', label: t.modeFull },
    { id: 'key_points', label: t.modeKeyPoints },
    { id: 'qa', label: t.modeQA },
    { id: 'scientific', label: t.modeScientific },
  ];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (newFiles: File[]) => {
    if (files.length + newFiles.length > 5) {
      alert("Maximum 5 files allowed.");
      return;
    }
    const newItems = newFiles.map(f => ({ file: f, id: Math.random().toString(36).substr(2, 9) }));
    setFiles(prev => [...prev, ...newItems]);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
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
    addFiles(Array.from(e.dataTransfer.files));
  };

  const handleSummarize = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setResult(null);

    try {
      // Convert all files to base64
      const processedFiles = await Promise.all(files.map(async (item) => {
        return new Promise<{ base64: string; type: string; name: string }>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const res = reader.result as string;
                resolve({
                    base64: res.split(',')[1],
                    type: item.file.type,
                    name: item.file.name
                });
            };
            reader.onerror = reject;
            reader.readAsDataURL(item.file);
        });
      }));

      const summary = await summarizeContent(processedFiles, mode);
      setResult(summary);
      
      // Smooth scroll to results after a short delay
      setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (e) {
      console.error(e);
      alert("Failed to summarize. Please check files and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-xl mx-auto px-6 pt-12 pb-32">
       {/* Header */}
      <div className="flex flex-col items-center justify-center mb-8 text-center animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="w-16 h-16 bg-white text-black flex items-center justify-center rounded-2xl shadow-[0_0_30px_rgba(255,255,255,0.25)] mb-6">
            <PaperLensLogo className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-light tracking-[0.15em] text-white uppercase leading-none mb-3">{t.appTitle}</h1>
        <div className="h-px w-12 bg-neutral-800 my-2"></div>
        <p className="text-[10px] text-neutral-400 uppercase tracking-[0.4em]">{t.subtitle}</p>
      </div>

      {/* File Input Box - Expands with content */}
      <div 
        onClick={() => files.length < 5 && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
            relative w-full transition-all duration-500 mb-8 rounded-2xl overflow-hidden
            flex flex-col
            ${isDragging ? 'bg-white/10 border-white' : 'bg-[#050505] border-neutral-800'}
            border
            ${files.length > 0 ? 'p-4' : 'aspect-[3/1] items-center justify-center cursor-pointer hover:bg-[#0a0a0a]'}
        `}
      >
        <input type="file" multiple ref={fileInputRef} className="hidden" onChange={handleFileSelect} />
        
        {files.length === 0 ? (
            <div className="flex flex-col items-center text-center">
                <Plus className="w-8 h-8 text-neutral-600 mb-2" />
                <span className="text-xs font-bold tracking-[0.2em] text-white uppercase">{t.addDocs}</span>
                <span className="text-[10px] text-neutral-500 mt-1 uppercase tracking-wider">Up to 5 files</span>
            </div>
        ) : (
            <>
                <div className="flex flex-col gap-2 w-full max-h-48 overflow-y-auto custom-scrollbar">
                    {files.map((f, i) => (
                        <div key={f.id} className="flex items-center justify-between bg-[#111] p-3 rounded-xl border border-white/5 animate-in slide-in-from-bottom-2 fade-in duration-300" style={{ animationDelay: `${i * 50}ms` }}>
                            <div className="flex items-center gap-3 overflow-hidden">
                                <FileText className="w-4 h-4 text-neutral-400 flex-shrink-0" />
                                <span className="text-xs text-white truncate font-light tracking-wide">{f.file.name}</span>
                            </div>
                            <button 
                                onClick={(e) => { e.stopPropagation(); removeFile(f.id); }}
                                className="p-1.5 hover:bg-white/10 rounded-full text-neutral-500 hover:text-white transition-colors"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
                {files.length < 5 && (
                    <button 
                        onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                        className="mt-3 w-full py-2 border border-dashed border-neutral-700 rounded-xl text-[10px] uppercase tracking-widest text-neutral-500 hover:text-white hover:border-neutral-500 transition-colors"
                    >
                        {t.addMore}
                    </button>
                )}
            </>
        )}
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-8">
        {MODES.map((m) => (
            <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`
                    py-3 px-2 rounded-xl text-[10px] font-bold tracking-widest uppercase transition-all duration-300
                    ${mode === m.id 
                        ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)] scale-105' 
                        : 'bg-[#0a0a0a] text-neutral-500 border border-neutral-800 hover:border-neutral-600 hover:text-white'}
                `}
            >
                {m.label}
            </button>
        ))}
      </div>

      {/* Generate Button */}
      <button
        onClick={handleSummarize}
        disabled={files.length === 0 || isProcessing}
        className={`
            w-full py-4 rounded-full font-bold text-xs tracking-[0.25em] uppercase transition-all duration-500 relative overflow-hidden group
            ${files.length === 0 
                ? 'bg-neutral-900 text-neutral-600 cursor-not-allowed' 
                : 'bg-white text-black hover:shadow-[0_0_40px_rgba(255,255,255,0.4)]'}
        `}
      >
        {isProcessing ? (
            <span className="flex items-center justify-center gap-2">
                <span className="w-1 h-1 bg-black rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1 h-1 bg-black rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1 h-1 bg-black rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </span>
        ) : (
            <span className="relative z-10 flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>{t.generateAnalysis}</span>
            </span>
        )}
      </button>

      {/* Results Area */}
      {result && (
        <div ref={resultsRef} className="mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-[0.2em]">{t.aiOutput}</h3>
                <button onClick={handleCopy} className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-neutral-500 hover:text-white transition-colors">
                    {copied ? <CheckCircle className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copied' : 'Copy'}
                </button>
            </div>
            
            <div className="bg-[#080808] border border-neutral-800 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden group">
                {/* Border Beam Effect on container */}
                <div className="absolute inset-0 pointer-events-none border border-white/5 rounded-2xl"></div>
                
                {/* Premium Text Rendering */}
                <PremiumTextRenderer text={result} />
            </div>
        </div>
      )}

    </div>
  );
};