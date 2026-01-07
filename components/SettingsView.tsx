import React, { useState } from 'react';
import { PaperLensLogo, Activity, Cpu, Shield, Zap, HardDrive, Trash2, User, Mail, Smartphone, Globe, LogOut, Edit2, Sparkles, CheckCircle, X } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';
import { AppLanguage } from '../utils/translations';

// Reusable Toggle Switch Component
const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
  <button 
    onClick={onChange}
    className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 relative ${checked ? 'bg-white' : 'bg-neutral-800'}`}
  >
    <div className={`w-4 h-4 rounded-full bg-black shadow-sm transition-transform duration-300 ${checked ? 'translate-x-6' : 'translate-x-0'} rtl:translate-x-0 rtl:${checked ? '-translate-x-6' : 'translate-x-0'}`} />
  </button>
);

// Reusable Setting Row Component
const SettingRow = ({ 
    icon: Icon, 
    label, 
    sublabel, 
    children,
    className
}: { 
    icon: React.ElementType, 
    label: string, 
    sublabel?: string, 
    children?: React.ReactNode,
    className?: string
}) => (
  <div className={`flex items-center justify-between py-4 group ${className}`}>
    <div className="flex items-center gap-4">
      <div className="p-2 bg-neutral-900 rounded-lg group-hover:bg-neutral-800 transition-colors">
         <Icon className="w-5 h-5 text-neutral-400 group-hover:text-white transition-colors" />
      </div>
      <div>
         <div className="text-sm font-medium text-white tracking-wide">{label}</div>
         {sublabel && <div className="text-[10px] text-neutral-500 uppercase tracking-wider mt-0.5">{sublabel}</div>}
      </div>
    </div>
    <div>{children}</div>
  </div>
);

export const SettingsView: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();

  // Settings State
  const [fastMode, setFastMode] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [batterySaver, setBatterySaver] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  
  // Premium / User State
  const [isPremium, setIsPremium] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
  // Stats
  const [translationCount] = useState(142);
  const [summaryCount] = useState(38);
  
  // User Profile
  const [user] = useState({
    name: "Alex Morgan",
    email: "alex.morgan@paperlens.ai",
    phone: "+1 (555) 012-3456"
  });

  const LANGUAGES: { code: AppLanguage; label: string; fontClass?: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ar', label: 'العربية', fontClass: 'font-arabic' },
    { code: 'es', label: 'Español' },
    { code: 'zh', label: '中文' },
  ];

  const handleUpgrade = () => {
    // Simulate purchase
    setTimeout(() => {
        setIsPremium(true);
        setShowUpgradeModal(false);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full max-w-xl mx-auto px-6 pt-12 pb-32 relative">
      
      {/* --- Upgrade Modal --- */}
      {showUpgradeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
             <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 max-w-sm w-full relative overflow-hidden shadow-[0_0_50px_rgba(255,255,255,0.1)]">
                <button 
                    onClick={() => setShowUpgradeModal(false)}
                    className="absolute top-4 right-4 p-2 text-neutral-500 hover:text-white transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col items-center text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-white text-black flex items-center justify-center mb-4 shadow-[0_0_20px_white]">
                        <Sparkles className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-bold uppercase tracking-widest text-white mb-2">{t.upgradeTitle}</h2>
                    <p className="text-xs text-neutral-400 font-light">{t.upgradeDesc}</p>
                </div>

                <div className="space-y-4 mb-8">
                    {[t.upgradeFeature1, t.upgradeFeature2, t.upgradeFeature3].map((feature, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <CheckCircle className="w-4 h-4 text-white" />
                            <span className="text-sm text-neutral-300">{feature}</span>
                        </div>
                    ))}
                </div>

                <button 
                    onClick={handleUpgrade}
                    className="w-full py-4 bg-white text-black font-bold text-xs uppercase tracking-[0.25em] rounded-xl hover:bg-neutral-200 transition-colors"
                >
                    {t.upgradeAction} <br/>
                    <span className="text-[10px] opacity-70 normal-case tracking-normal">{t.upgradePrice}</span>
                </button>
             </div>
          </div>
      )}

      {/* Profile Header */}
      <div className="flex flex-col items-center mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
         <div 
            onClick={() => !isPremium && setShowUpgradeModal(true)}
            className={`relative group mb-4 ${!isPremium ? 'cursor-pointer' : ''}`}
         >
            <div className={`w-24 h-24 rounded-full bg-gradient-to-br from-neutral-800 to-black border ${isPremium ? 'border-white shadow-[0_0_20px_rgba(255,255,255,0.3)]' : 'border-white/10'} flex items-center justify-center overflow-hidden transition-all duration-500`}>
                <span className="text-3xl font-light text-white tracking-widest">{user.name.split(' ').map(n => n[0]).join('')}</span>
            </div>
            {!isPremium && (
                <div className="absolute -bottom-2 -right-2 bg-white text-black text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg group-hover:scale-110 transition-transform">
                    {t.upgradeBtn}
                </div>
            )}
            {isPremium && (
                 <div className="absolute bottom-0 right-0 p-2 bg-white rounded-full text-black">
                    <Sparkles className="w-3 h-3" />
                </div>
            )}
         </div>
         <h2 className="text-xl font-medium text-white tracking-wide mb-1">{user.name}</h2>
         <p className={`text-xs uppercase tracking-widest ${isPremium ? 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]' : 'text-neutral-500'}`}>
            {isPremium ? t.profileHeaderPremium : t.profileHeaderFree}
         </p>
      </div>

      {/* Account Details Card */}
      <div className="bg-[#080808] border border-neutral-800 rounded-2xl p-6 mb-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
        <h3 className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.3em] mb-4">{t.accountDetails}</h3>
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <div className="p-2 bg-neutral-900 rounded-lg">
                    <Mail className="w-4 h-4 text-neutral-400" />
                </div>
                <div className="flex-1">
                    <span className="text-xs text-neutral-500 uppercase tracking-wider block mb-0.5">{t.email}</span>
                    <span className="text-sm text-white tracking-wide">{user.email}</span>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <div className="p-2 bg-neutral-900 rounded-lg">
                    <Smartphone className="w-4 h-4 text-neutral-400" />
                </div>
                <div className="flex-1">
                    <span className="text-xs text-neutral-500 uppercase tracking-wider block mb-0.5">{t.phone}</span>
                    <span className="text-sm text-white tracking-wide">{user.phone}</span>
                </div>
            </div>
        </div>
      </div>

      {/* App Language Selector */}
      <div className="mb-8 animate-in fade-in slide-in-from-bottom-3 duration-700">
        <h3 className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.3em] mb-3 px-2">{t.appLanguage}</h3>
        <div className="grid grid-cols-2 gap-2">
            {LANGUAGES.map((lang) => (
                <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`
                        flex items-center justify-center py-3 rounded-xl border transition-all duration-300
                        ${language === lang.code 
                            ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]' 
                            : 'bg-[#0a0a0a] text-neutral-500 border-neutral-800 hover:border-neutral-600 hover:text-white'}
                    `}
                >
                    <span className={`text-sm ${lang.fontClass || ''} ${language === lang.code ? 'font-bold' : 'font-normal'}`}>
                        {lang.label}
                    </span>
                </button>
            ))}
        </div>
      </div>

      {/* Activity Stats (No Usage Limit) */}
      <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
         <h3 className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.3em] mb-3 px-2">{t.usageTitle}</h3>
         <div className="flex gap-4">
            <div className="flex-1 bg-[#080808] rounded-2xl p-5 border border-neutral-800 flex flex-col items-center justify-center">
                <div className="text-3xl font-light text-white mb-2">{translationCount}</div>
                <div className="text-[10px] text-neutral-500 uppercase tracking-wider">{t.usageTranslations}</div>
            </div>
            <div className="flex-1 bg-[#080808] rounded-2xl p-5 border border-neutral-800 flex flex-col items-center justify-center">
                <div className="text-3xl font-light text-white mb-2">{summaryCount}</div>
                <div className="text-[10px] text-neutral-500 uppercase tracking-wider">{t.usageSummaries}</div>
            </div>
         </div>
      </div>

      {/* Device AI Performance Settings */}
      <div className="divide-y divide-neutral-900 animate-in fade-in slide-in-from-bottom-5 duration-700">
         <div className="py-2">
            <h3 className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.3em] mb-2 mt-4 px-2">{t.aiPerformance}</h3>
            
            <SettingRow icon={Zap} label={t.turbo} sublabel={t.turboDesc}>
                <Toggle checked={fastMode} onChange={() => setFastMode(!fastMode)} />
            </SettingRow>
            
            <SettingRow icon={Cpu} label={t.bgAnalysis} sublabel={t.bgDesc}>
                <Toggle checked={autoSave} onChange={() => setAutoSave(!autoSave)} />
            </SettingRow>

            <SettingRow icon={Activity} label={t.batterySaver} sublabel={t.batterySaverDesc}>
                <Toggle checked={batterySaver} onChange={() => setBatterySaver(!batterySaver)} />
            </SettingRow>
         </div>

         <div className="py-2">
            <h3 className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.3em] mb-2 mt-4 px-2">{t.interface}</h3>
            <SettingRow icon={Shield} label={t.highContrast} sublabel={t.hcDesc}>
                <Toggle checked={highContrast} onChange={() => setHighContrast(!highContrast)} />
            </SettingRow>
         </div>

         <div className="py-2">
            <h3 className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.3em] mb-2 mt-4 px-2">{t.storage}</h3>
            <SettingRow icon={HardDrive} label={t.localCache} sublabel="14.2 MB Used">
                <button className="text-xs text-white hover:text-neutral-300 underline underline-offset-4 decoration-neutral-700 transition-colors">
                    Manage
                </button>
            </SettingRow>
             <div className="flex items-center justify-between py-4 group cursor-pointer hover:bg-red-900/10 -mx-2 px-2 rounded-lg transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-neutral-900 rounded-lg group-hover:bg-red-900/20 group-hover:text-red-500 transition-colors">
                     <Trash2 className="w-5 h-5 text-neutral-400 group-hover:text-red-500 transition-colors" />
                  </div>
                  <div>
                     <div className="text-sm font-medium text-neutral-300 group-hover:text-red-400 transition-colors tracking-wide">{t.clearHistory}</div>
                  </div>
                </div>
            </div>
         </div>
      </div>

      {/* Logout Button */}
      <button className="mt-8 mb-4 w-full py-4 border border-red-900/30 bg-red-900/10 hover:bg-red-900/20 rounded-2xl flex items-center justify-center gap-2 group transition-all duration-300">
         <LogOut className="w-4 h-4 text-red-700 group-hover:text-red-500 transition-colors" />
         <span className="text-xs font-bold text-red-800 group-hover:text-red-500 uppercase tracking-[0.2em] transition-colors">{t.logout}</span>
      </button>
      
      <div className="text-center py-4">
         <p className="text-[10px] text-neutral-700 uppercase tracking-[0.3em]">PaperLens Engine v1.0.4</p>
      </div>

    </div>
  );
};