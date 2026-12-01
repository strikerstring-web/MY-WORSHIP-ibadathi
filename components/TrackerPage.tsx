import React, { useState, useEffect } from 'react';
import { UserData, PrayerTimings } from '../types';

interface TrackerPageProps {
  state: UserData & { todayTimings: PrayerTimings | null; isExcusedToday?: boolean };
  setCurrentView: (view: string) => void;
  updateTotalDhikrCount: (delta: number) => void;
  t: (key: string) => string;
  embedded?: boolean;
}

interface DhikrOption {
  id: string;
  name: string;
  arabic: string;
  meaning: string;
  defaultTarget: number;
}

const DHIKR_OPTIONS: DhikrOption[] = [
  { id: 'subhanallah', name: 'SubhanAllah', arabic: 'سُبْحَانَ اللَّهِ', meaning: 'Glory be to Allah', defaultTarget: 33 },
  { id: 'alhamdulillah', name: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', meaning: 'All praise is for Allah', defaultTarget: 33 },
  { id: 'allahuakbar', name: 'Allahu Akbar', arabic: 'اللَّهُ أَكْبَرُ', meaning: 'Allah is the Greatest', defaultTarget: 34 },
  { id: 'astaghfirullah', name: 'Astaghfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ', meaning: 'I seek forgiveness from Allah', defaultTarget: 100 },
  { id: 'lailaha', name: 'La Ilaha Illa Allah', arabic: 'لَا إِلَهَ إِلَّا اللَّهُ', meaning: 'There is no god but Allah', defaultTarget: 100 },
  { id: 'salawat', name: 'Salawat on Prophet ﷺ', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', meaning: 'Blessings upon Prophet Muhammad', defaultTarget: 100 },
  { id: 'custom', name: 'Custom Dhikr', arabic: 'ذِكْرُ اللَّهِ', meaning: 'Continuous remembrance', defaultTarget: 100 },
];

const PRESET_TARGETS = [33, 99, 100, 300, 500, 1000];

const TrackerPage: React.FC<TrackerPageProps> = ({ state, setCurrentView, updateTotalDhikrCount, t, embedded = false }) => {
  const userKey = state.profile.username || 'guest';
  const storageKey = `ibadathi_tracker_dhikr_${userKey}`;

  const [count, setCount] = useState<number>(0);
  const [target, setTarget] = useState<number>(33);
  const [laps, setLaps] = useState<number>(0);
  const [selectedDhikr, setSelectedDhikr] = useState<DhikrOption>(DHIKR_OPTIONS[0]);
  const [customName, setCustomName] = useState<string>('');

  const [isSetModalOpen, setIsSetModalOpen] = useState<boolean>(false);
  const [setTargetInput, setSetTargetInput] = useState<string>('33');
  const [setCountInput, setSetCountInput] = useState<string>('0');
  const [selectedDhikrId, setSelectedDhikrId] = useState<string>('subhanallah');

  const [isPressing, setIsPressing] = useState<boolean>(false);
  const [justCompletedLap, setJustCompletedLap] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.count === 'number') setCount(parsed.count);
        if (typeof parsed.target === 'number') setTarget(parsed.target);
        if (typeof parsed.laps === 'number') setLaps(parsed.laps);
        if (parsed.dhikrId) {
          const match = DHIKR_OPTIONS.find(d => d.id === parsed.dhikrId);
          if (match) setSelectedDhikr(match);
        }
        if (parsed.customName) setCustomName(parsed.customName);
      }
    } catch (e) {
      console.warn("Failed to load tracker dhikr state", e);
    }
  }, [storageKey]);

  const saveState = (newCount: number, newTarget: number, newLaps: number, dhikrId: string, custom?: string) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        count: newCount,
        target: newTarget,
        laps: newLaps,
        dhikrId,
        customName: custom || customName
      }));
    } catch (e) {
      console.warn("Failed to persist tracker dhikr", e);
    }
  };

  const handleCount = () => {
    setIsPressing(true);
    setTimeout(() => setIsPressing(false), 140);

    if ('vibrate' in navigator) {
      navigator.vibrate(30);
    }

    const nextCount = count + 1;
    let nextLaps = laps;

    if (target > 0 && nextCount % target === 0) {
      nextLaps = laps + 1;
      setJustCompletedLap(true);
      setTimeout(() => setJustCompletedLap(false), 2000);
      if ('vibrate' in navigator) {
        navigator.vibrate([60, 50, 100]);
      }
    }

    setCount(nextCount);
    setLaps(nextLaps);
    updateTotalDhikrCount(1);
    saveState(nextCount, target, nextLaps, selectedDhikr.id);
  };

  const handleReset = () => {
    if ('vibrate' in navigator) navigator.vibrate(40);
    setCount(0);
    setLaps(0);
    saveState(0, target, 0, selectedDhikr.id);
  };

  const openSetModal = () => {
    setSetCountInput(count.toString());
    setSetTargetInput(target.toString());
    setSelectedDhikrId(selectedDhikr.id);
    setIsSetModalOpen(true);
  };

  const handleApplySet = () => {
    const parsedTarget = Math.max(1, parseInt(setTargetInput, 10) || 33);
    const parsedCount = Math.max(0, parseInt(setCountInput, 10) || 0);
    const chosenDhikr = DHIKR_OPTIONS.find(d => d.id === selectedDhikrId) || selectedDhikr;

    setTarget(parsedTarget);
    setCount(parsedCount);
    setSelectedDhikr(chosenDhikr);
    setIsSetModalOpen(false);
    saveState(parsedCount, parsedTarget, laps, chosenDhikr.id, customName);

    if ('vibrate' in navigator) navigator.vibrate(30);
  };

  const progressPercentage = target > 0 ? Math.min(100, Math.round(((count % target) / target) * 100)) : 100;

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar scroll-container px-4 sm:px-6 pt-5 pb-28 w-full bg-ivory dark:bg-[#14080D]">
      <div className="content-limit w-full space-y-5">
        {!embedded && (
          <div className="flex items-center justify-between animate-fade-up">
            <div>
              <p className="text-xs font-medium text-maroon dark:text-gold-soft">Worship & Reflection</p>
              <h1 className="text-2xl font-bold text-ink dark:text-ivory tracking-tight">Tracker & Dhikr</h1>
            </div>
            <div className="w-11 h-11 rounded-xl bg-maroon-deep text-gold flex items-center justify-center border border-gold/30">
              <i className="fas fa-fingerprint text-base"></i>
            </div>
          </div>
        )}

        {/* Digital Dhikr Counter Card */}
        <section className="card-premium !p-5 sm:!p-6 border-gold/35 animate-fade-up">
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="text-sm font-bold text-gold truncate">
              {selectedDhikr.id === 'custom' && customName ? customName : selectedDhikr.name}
            </span>
            <div className="flex items-center gap-2 text-xs text-gold-soft/85 tabular-nums shrink-0">
              {laps > 0 && (
                <>
                  <span className="font-semibold text-gold">Laps: {laps}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>Target: {target}</span>
            </div>
          </div>

          {/* Arabic Phrase */}
          <div className="text-center my-3">
            <p className="arabic-font text-3xl sm:text-4xl font-bold text-white leading-relaxed" dir="rtl">
              {selectedDhikr.arabic}
            </p>
            <p className="text-xs text-gold-soft/85 mt-1">
              {selectedDhikr.meaning}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="w-full my-4">
            <div className="flex justify-between items-center text-xs text-gold-soft/85 mb-1.5 tabular-nums">
              <span>Progress</span>
              <span className="font-semibold text-gold">
                {count % target} / {target} ({progressPercentage}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/30 overflow-hidden">
              <div
                className="h-full rounded-full bg-gold transition-all duration-200"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>

          {justCompletedLap && (
            <div className="mb-4 py-2.5 px-3 bg-maroon-deep border border-gold/50 rounded-xl text-center text-xs font-semibold text-gold-soft animate-pop">
              Alhamdulillah! Target reached.
            </div>
          )}

          {/* Main Tactile Count Button */}
          <div className="flex justify-center my-5">
            <button
              type="button"
              onClick={handleCount}
              className={`w-44 h-44 rounded-full flex flex-col items-center justify-center relative transition-transform duration-150 select-none cursor-pointer bg-maroon-deep hover:bg-maroon text-white border-4 border-gold/60 shadow-lg ${
                isPressing ? 'scale-95' : 'active:scale-95'
              }`}
            >
              <div className="absolute inset-2 rounded-full border border-gold/30 pointer-events-none"></div>
              <span className="text-5xl font-bold tabular-nums tracking-tight leading-none mb-1.5">
                {count}
              </span>
              <span className="text-xs font-semibold uppercase tracking-widest text-gold-soft flex items-center gap-1.5">
                <i className="fas fa-hand-pointer text-[11px] text-gold"></i>
                <span>COUNT</span>
              </span>
            </button>
          </div>

          {/* Reset & Set Target Controls */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gold/20">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-4 rounded-xl bg-maroon-deep hover:bg-maroon text-white border border-gold/30 font-semibold text-xs flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <i className="fas fa-rotate-left text-xs text-gold-soft"></i>
              <span>{t('reset')}</span>
            </button>

            <button
              type="button"
              onClick={openSetModal}
              className="min-h-[44px] px-4 rounded-xl bg-gold hover:bg-gold-soft text-maroon-deep font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <i className="fas fa-sliders text-xs"></i>
              <span>Set Target</span>
            </button>
          </div>
        </section>

        {/* Worship Hub Shortcuts */}
        <section className="space-y-2.5 animate-fade-up stagger-1">
          <h2 className="text-sm font-bold text-ink dark:text-ivory px-0.5">Worship Trackers</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setCurrentView('quran')}
              className="card-premium !p-4 min-h-[68px] flex items-center gap-3.5 text-left hover:border-gold active:scale-[0.98]"
            >
              <div className="w-11 h-11 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-lg shrink-0">
                <i className="fas fa-book-open"></i>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-sm truncate">{t('quran')}</h3>
                <p className="text-xs text-gold-soft/85 truncate mt-0.5">
                  {state.quranProgress.surah
                    ? `${state.quranProgress.surah}${state.quranProgress.page ? ` · Page ${state.quranProgress.page}` : ''}`
                    : 'Log daily reading'}
                </p>
              </div>
              <i className="fas fa-chevron-right text-gold-soft/75 text-xs shrink-0"></i>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('fasting')}
              className="card-premium !p-4 min-h-[68px] flex items-center gap-3.5 text-left hover:border-gold active:scale-[0.98]"
            >
              <div className="w-11 h-11 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-lg shrink-0">
                <i className="fas fa-moon"></i>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-sm truncate">{t('fasting')}</h3>
                <p className="text-xs text-gold-soft/85 truncate mt-0.5">
                  Ramadan & Sunnah fasts
                </p>
              </div>
              <i className="fas fa-chevron-right text-gold-soft/75 text-xs shrink-0"></i>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('qibla')}
              className="card-premium !p-4 min-h-[68px] flex items-center gap-3.5 text-left hover:border-gold active:scale-[0.98]"
            >
              <div className="w-11 h-11 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-lg shrink-0">
                <i className="fas fa-compass"></i>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-sm truncate">{t('qibla')}</h3>
                <p className="text-xs text-gold-soft/85 truncate mt-0.5">
                  Direction towards the Kaaba
                </p>
              </div>
              <i className="fas fa-chevron-right text-gold-soft/75 text-xs shrink-0"></i>
            </button>

            {state.profile.sex === 'female' && (
              <button
                type="button"
                onClick={() => setCurrentView('women')}
                className="card-premium !p-4 min-h-[68px] flex items-center gap-3.5 text-left hover:border-gold active:scale-[0.98]"
              >
                <div className="w-11 h-11 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-lg shrink-0">
                  <i className="fas fa-leaf"></i>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-white text-sm truncate">{t('womensSpace')}</h3>
                  <p className="text-xs text-gold-soft/85 truncate mt-0.5">
                    Cycle & exemption tracker
                  </p>
                </div>
                <i className="fas fa-chevron-right text-gold-soft/75 text-xs shrink-0"></i>
              </button>
            )}
          </div>
        </section>

        {/* Set Target Modal */}
        {isSetModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-maroon-burgundy text-white border border-gold/35 rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-md shadow-xl space-y-4 animate-pop max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-gold/20">
                <h3 className="text-base font-bold text-white">Set Dhikr & Target</h3>
                <button
                  type="button"
                  onClick={() => setIsSetModalOpen(false)}
                  aria-label="Close"
                  className="w-10 h-10 rounded-full bg-maroon-deep border border-gold/25 text-gold-soft flex items-center justify-center"
                >
                  <i className="fas fa-xmark text-sm"></i>
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-gold-soft block mb-2">
                  Select Recitation
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto no-scrollbar">
                  {DHIKR_OPTIONS.map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setSelectedDhikrId(d.id);
                        setSetTargetInput(d.defaultTarget.toString());
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        selectedDhikrId === d.id
                          ? 'border-gold bg-maroon text-white ring-1 ring-gold/50'
                          : 'border-gold/20 bg-maroon-deep/70 text-white/90 hover:border-gold/50'
                      }`}
                    >
                      <p className="text-xs font-bold truncate">{d.name}</p>
                      <p className="arabic-font text-xs text-gold-soft truncate" dir="rtl">{d.arabic}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gold-soft block mb-2">
                  Target Goal
                </label>
                <div className="flex gap-1.5 flex-wrap mb-2.5">
                  {PRESET_TARGETS.map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSetTargetInput(val.toString())}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                        setTargetInput === val.toString()
                          ? 'bg-gold text-maroon-deep font-bold'
                          : 'bg-maroon-deep text-gold-soft border border-gold/25'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="1"
                  value={setTargetInput}
                  onChange={(e) => setSetTargetInput(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 rounded-xl font-semibold text-sm text-ink dark:text-ivory outline-none focus:border-gold tabular-nums"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gold-soft block mb-1.5">
                  Set Current Count
                </label>
                <input
                  type="number"
                  min="0"
                  value={setCountInput}
                  onChange={(e) => setSetCountInput(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 rounded-xl font-semibold text-sm text-ink dark:text-ivory outline-none focus:border-gold tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSetModalOpen(false)}
                  className="min-h-[44px] rounded-xl bg-maroon-deep border border-gold/25 font-semibold text-xs text-gold-soft"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplySet}
                  className="min-h-[44px] rounded-xl bg-gold hover:bg-gold-soft font-bold text-xs text-maroon-deep"
                >
                  Apply & Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackerPage;
