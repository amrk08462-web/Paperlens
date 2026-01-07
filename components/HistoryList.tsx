import React from 'react';
import { TranslationHistoryItem } from '../types';
import { Download, Trash2 } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface HistoryListProps {
  history: TranslationHistoryItem[];
  onDelete: (id: string) => void;
  onDownload: (item: TranslationHistoryItem) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, onDelete, onDownload }) => {
  const { t } = useLanguage();

  if (history.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-neutral-600">{t.noHistory}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-neutral-900">
      {history.map((item) => (
        <div key={item.id} className="flex items-center justify-between p-4 hover:bg-neutral-900/50 transition-colors">
          
          <div className="flex flex-col min-w-0 pr-4">
            <h4 className="text-sm font-medium text-white truncate mb-1">
               {item.fileName}
            </h4>
            <div className="flex items-center gap-2">
               <span className={`w-2 h-2 rounded-full ${item.status === 'completed' ? 'bg-green-500' : item.status === 'failed' ? 'bg-red-500' : 'bg-yellow-500'}`}></span>
               <span className="text-xs text-neutral-400 font-medium uppercase">{item.originalLanguage} → {item.targetLanguage}</span>
            </div>
          </div>
            
          <div className="flex items-center gap-3">
            {item.status === 'completed' && (
              <button 
                onClick={() => onDownload(item)}
                className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-all"
                title="Download"
              >
                <Download className="w-5 h-5" />
              </button>
            )}
            <button 
              onClick={() => onDelete(item.id)}
              className="p-2 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 rounded-lg transition-all"
              title="Delete"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};