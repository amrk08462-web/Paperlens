import React, { useState } from 'react';
import { TranslationView } from './components/TranslationView';
import { SummarizeView } from './components/SummarizeView';
import { SettingsView } from './components/SettingsView';
import { Languages, Settings, Sparkles } from './components/Icons';
import { Tab } from './types';
import { useLanguage } from './contexts/LanguageContext';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('translate');
  const { t, language } = useLanguage();

  return (
    <div className={`min-h-screen bg-black text-white selection:bg-white selection:text-black flex flex-col relative overflow-hidden ${language === 'ar' ? 'font-arabic' : 'font-sans'}`}>
      
      {/* Texture Overlay */}
      <div className="bg-noise"></div>
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden pb-32 scroll-smooth relative z-10">
        {activeTab === 'translate' && <TranslationView />}
        {activeTab === 'summarize' && <SummarizeView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Floating Glass Dock - Luxury Style */}
      <div className="fixed bottom-10 left-0 right-0 z-50 pointer-events-none flex justify-center">
        <div className="pointer-events-auto glass-panel rounded-full px-10 py-5 shadow-[0_20px_50px_-10px_rgba(0,0,0,1)] flex items-center gap-14 transition-all duration-500 hover:border-white/20">
            <button
              onClick={() => setActiveTab('translate')}
              className={`group flex flex-col items-center justify-center relative transition-all duration-500 ${
                activeTab === 'translate' ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <div className={`transition-transform duration-500 ${activeTab === 'translate' ? '-translate-y-1 scale-110' : ''}`}>
                 <Languages className="w-6 h-6" />
              </div>
              {activeTab === 'translate' && (
                <span className="absolute -bottom-3 w-1 h-1 bg-white rounded-full shadow-[0_0_10px_white]"></span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('summarize')}
              className={`group flex flex-col items-center justify-center relative transition-all duration-500 ${
                activeTab === 'summarize' ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <div className={`transition-transform duration-500 ${activeTab === 'summarize' ? '-translate-y-1 scale-110' : ''}`}>
                 <Sparkles className="w-6 h-6" />
              </div>
              {activeTab === 'summarize' && (
                <span className="absolute -bottom-3 w-1 h-1 bg-white rounded-full shadow-[0_0_10px_white]"></span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`group flex flex-col items-center justify-center relative transition-all duration-500 ${
                activeTab === 'settings' ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <div className={`transition-transform duration-500 ${activeTab === 'settings' ? '-translate-y-1 scale-110' : ''}`}>
                 <Settings className="w-6 h-6" />
              </div>
              {activeTab === 'settings' && (
                <span className="absolute -bottom-3 w-1 h-1 bg-white rounded-full shadow-[0_0_10px_white]"></span>
              )}
            </button>
        </div>
      </div>
    </div>
  );
};

export default App;