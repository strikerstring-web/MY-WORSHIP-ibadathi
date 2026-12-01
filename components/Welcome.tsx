import React from 'react';
import { Language } from '../types';

interface WelcomeProps {
  onEnter: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const Welcome: React.FC<WelcomeProps> = ({ onEnter, language, setLanguage, t }) => {
  const languages: { code: Language; label: string; nativeHint: string; icon: string }[] = [
    { code: 'ar', label: 'العربية', nativeHint: 'Arabic', icon: 'fa-kaaba' },
    { code: 'en', label: 'English', nativeHint: 'English', icon: 'fa-globe' },
    { code: 'ml', label: 'മലയാളം', nativeHint: 'Malayalam', icon: 'fa-language' },
    { code: 'ta', label: 'தமிழ்', nativeHint: 'Tamil', icon: 'fa-feather' },
  ];

  return (
    <div className="flex flex-col items-center justify-between h-full w-full px-5 py-8 bg-ivory text-ink overflow-y-auto no-scrollbar">
      <div className="w-full max-w-md flex-1 flex flex-col items-center justify-center py-4">
        {/* Minimalist Maroon & Gold Emblem */}
        <div className="animate-fade-up flex flex-col items-center text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-maroon-deep text-gold border border-gold/40 flex items-center justify-center mb-6 shadow-sm">
            <i className="fas fa-mosque text-2xl"></i>
          </div>

          <span className="text-5xl font-bold text-maroon-deep font-title-ar block tracking-tight leading-none mb-4">
            عبادتي
          </span>

          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-gold/60"></span>
            <p className="text-maroon font-title-en text-xs tracking-[0.22em]">
              Ibadathi
            </p>
            <span className="h-px w-8 bg-gold/60"></span>
          </div>

          <p className="text-ink-secondary text-sm font-medium max-w-[280px] mx-auto leading-relaxed mt-5">
            {t('welcomeSub')}
          </p>
        </div>

        {/* Language Selection Grid (Maroon Cards) */}
        <div className="w-full max-w-sm space-y-4 animate-fade-up stagger-1">
          <p className="text-xs font-semibold text-ink-secondary text-center tracking-wide">
            {t('selectLanguage')}
          </p>

          <div className="grid grid-cols-2 gap-3">
            {languages.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`relative min-h-[82px] p-3.5 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all active:scale-[0.98] border ${
                    isSelected
                      ? 'bg-maroon border-gold shadow-md ring-2 ring-gold/45 text-white'
                      : 'bg-maroon-burgundy border-gold/25 hover:border-gold/60 text-white'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm transition-colors ${
                      isSelected
                        ? 'bg-gold text-maroon-deep'
                        : 'bg-maroon-deep text-gold-soft border border-gold/25'
                    }`}
                  >
                    <i className={`fas ${lang.icon}`}></i>
                  </div>
                  <span className="text-sm font-bold leading-tight text-white">
                    {lang.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Primary CTA */}
      <div className="w-full max-w-sm pt-6 pb-2 animate-fade-up stagger-2">
        <button
          type="button"
          onClick={onEnter}
          className="w-full min-h-[52px] px-6 rounded-2xl bg-maroon hover:bg-maroon-deep text-white font-semibold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] shadow-sm border border-gold/30"
        >
          <span>{t('getStarted')}</span>
          <i className={`fas ${language === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right'} text-xs text-gold`}></i>
        </button>
      </div>
    </div>
  );
};

export default Welcome;