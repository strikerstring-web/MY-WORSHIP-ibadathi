import React, { useState, useMemo, useRef, useEffect } from 'react';
import { UserData, QuranProgress, PrayerTimings } from '../types';
import { SURAHS } from '../constants';

interface QuranTrackerProps {
  state: UserData & { todayTimings: PrayerTimings | null };
  onUpdate: (progress: QuranProgress) => void;
  setCurrentView: (view: any) => void;
  t: (key: string) => string;
  isTabView?: boolean;
}

const QuranTracker: React.FC<QuranTrackerProps> = ({ state, onUpdate, setCurrentView, t, isTabView = false }) => {
  const [surahInput, setSurahInput] = useState(state.quranProgress.surah || '');
  const [ayahInput, setAyahInput] = useState(state.quranProgress.ayah || '');
  const [juzInput, setJuzInput] = useState(state.quranProgress.juz || '');
  const [pageInput, setPageInput] = useState(state.quranProgress.page || '');
  const [showDropdown, setShowDropdown] = useState(false);
  const [savedAlert, setSavedAlert] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredSurahs = useMemo(() => {
    if (!surahInput) return SURAHS.slice(0, 6);
    return SURAHS.filter(s => s.toLowerCase().includes(surahInput.toLowerCase())).slice(0, 6);
  }, [surahInput]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePageStep = (delta: number) => {
    const current = parseInt(pageInput, 10) || 0;
    const next = Math.max(1, Math.min(604, current + delta));
    setPageInput(next.toString());
  };

  const handleSave = () => {
    onUpdate({
      surah: surahInput,
      ayah: ayahInput,
      juz: juzInput,
      page: pageInput,
      lastUpdated: new Date().toISOString()
    });
    setSavedAlert(true);
    setTimeout(() => setSavedAlert(false), 2500);
    if ('vibrate' in navigator) navigator.vibrate(40);
  };

  const inputClasses =
    "w-full min-h-[48px] px-4 py-3 bg-ivory dark:bg-[#14080D] border border-gold/30 rounded-xl focus:border-gold focus:ring-2 focus:ring-gold/25 outline-none font-semibold text-ink dark:text-ivory text-sm";
  const labelClasses = "text-xs font-semibold text-gold-soft mb-1.5 block";

  return (
    <div className="flex flex-col h-full bg-ivory dark:bg-[#14080D] animate-fade-up overflow-hidden">
      {/* Deep Maroon Header */}
      <header className="px-5 pt-10 pb-5 bg-maroon-deep text-white shrink-0 border-b border-gold/25">
        <div className="content-limit flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {!isTabView && (
              <button
                type="button"
                onClick={() => setCurrentView(null)}
                aria-label={t('back')}
                className="w-11 h-11 flex items-center justify-center bg-white/10 rounded-xl border border-gold/25 active:scale-95 transition-transform shrink-0"
              >
                <i className="fas fa-chevron-left text-xs text-gold-soft"></i>
              </button>
            )}
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-white truncate">{t('quran')}</h1>
              <p className="text-xs text-gold-soft/85 mt-0.5 truncate">Track your daily recitation & Mushaf page</p>
            </div>
          </div>

          <div className="w-10 h-10 rounded-xl bg-white/10 border border-gold/30 flex items-center justify-center text-gold shrink-0">
            <i className="fas fa-book-quran text-sm"></i>
          </div>
        </div>
      </header>

      <div className={`flex-1 overflow-y-auto px-4 sm:px-6 pt-5 no-scrollbar ${isTabView ? 'pb-28' : 'pb-10'}`}>
        <div className="content-limit space-y-5">
          {/* Last Read Summary Card */}
          <div className="card-premium !p-5 text-center border-gold/35">
            <div className="w-12 h-12 bg-maroon-deep rounded-2xl flex items-center justify-center mx-auto mb-3 text-gold text-xl border border-gold/35">
              <i className="fas fa-book-open"></i>
            </div>
            <p className="text-xs font-medium text-gold-soft/85 mb-1">{t('lastRead')}</p>
            <h2 className="text-xl font-bold text-white leading-tight">
              {state.quranProgress.surah
                ? `${state.quranProgress.surah}${state.quranProgress.ayah ? `, ${t('ayah')} ${state.quranProgress.ayah}` : ''}`
                : 'Not Started Yet'}
            </h2>

            {(state.quranProgress.page || state.quranProgress.juz) && (
              <div className="flex items-center justify-center gap-2 mt-2 text-xs font-semibold text-gold tabular-nums">
                {state.quranProgress.page && <span>{t('page')} {state.quranProgress.page}</span>}
                {state.quranProgress.page && state.quranProgress.juz && <span aria-hidden="true">·</span>}
                {state.quranProgress.juz && <span>{t('juz')} {state.quranProgress.juz}</span>}
              </div>
            )}
          </div>

          {/* Reading Progress Form */}
          <div className="card-premium !p-5 space-y-4">
            {/* Add Page No (Mushaf) */}
            <div className="p-4 bg-maroon-deep/75 border border-gold/30 rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-gold-soft flex items-center gap-2">
                  <i className="fas fa-file-lines text-gold"></i>
                  <span>{t('addPageNo')} (Mushaf)</span>
                </label>
                <span className="text-xs text-gold-soft/80 tabular-nums">1 – 604</span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePageStep(-1)}
                  className="w-12 h-12 bg-white/10 hover:bg-white/20 border border-gold/30 rounded-xl flex items-center justify-center text-gold-soft active:scale-95 transition-transform shrink-0"
                  aria-label="Previous Page"
                >
                  <i className="fas fa-minus text-xs"></i>
                </button>

                <input
                  type="number"
                  min="1"
                  max="604"
                  placeholder="e.g. 142"
                  className={`${inputClasses} text-center text-base font-bold tabular-nums`}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                />

                <button
                  type="button"
                  onClick={() => handlePageStep(1)}
                  className="w-12 h-12 bg-white/10 hover:bg-white/20 border border-gold/30 rounded-xl flex items-center justify-center text-gold-soft active:scale-95 transition-transform shrink-0"
                  aria-label="Next Page"
                >
                  <i className="fas fa-plus text-xs"></i>
                </button>
              </div>
            </div>

            {/* Surah Selection */}
            <div className="relative" ref={dropdownRef}>
              <label className={labelClasses}>{t('surah')}</label>
              <input
                type="text"
                placeholder="e.g. Al-Baqarah"
                className={inputClasses}
                value={surahInput}
                onFocus={() => setShowDropdown(true)}
                onChange={(e) => { setSurahInput(e.target.value); setShowDropdown(true); }}
              />
              {showDropdown && filteredSurahs.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-maroon-deep rounded-xl shadow-lg border border-gold/40 p-1.5 z-40 max-h-52 overflow-y-auto">
                  {filteredSurahs.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => { setSurahInput(s); setShowDropdown(false); }}
                      className="w-full min-h-[40px] text-left px-3.5 py-2 hover:bg-white/10 rounded-lg text-sm font-semibold text-white"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Juz & Ayah */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClasses}>{t('juz')}</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  placeholder="1 - 30"
                  className={`${inputClasses} tabular-nums`}
                  value={juzInput}
                  onChange={(e) => setJuzInput(e.target.value)}
                />
              </div>
              <div>
                <label className={labelClasses}>{t('ayah')}</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Verse #"
                  className={`${inputClasses} tabular-nums`}
                  value={ayahInput}
                  onChange={(e) => setAyahInput(e.target.value)}
                />
              </div>
            </div>

            {savedAlert && (
              <div className="p-3 bg-maroon-deep border border-gold/50 rounded-xl flex items-center justify-center gap-2 text-gold-soft text-xs font-semibold animate-pop">
                <i className="fas fa-circle-check text-gold"></i>
                <span>Reading progress saved!</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSave}
              className="w-full min-h-[48px] bg-gold hover:bg-gold-soft text-maroon-deep rounded-xl font-bold text-sm active:scale-[0.98] transition-all shadow-sm"
            >
              {t('save')}
            </button>
          </div>

          {/* Quran Virtue */}
          <div className="card-premium !p-5 border-gold/30">
            <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-gold">
              <i className="fas fa-book-open"></i>
              <span>{t('quranVirtue')}</span>
            </div>
            <p className="text-white arabic-font text-xl leading-relaxed text-right font-bold mb-2.5" dir="rtl">
              مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ
            </p>
            <p className="text-[#F2E6EA] text-xs sm:text-sm leading-relaxed">
              "Whoever reads a letter from the Book of Allah, he will have a reward ten-fold..."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuranTracker;