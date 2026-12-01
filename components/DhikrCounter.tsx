import React, { useState } from 'react';
import { UserData, PrayerTimings } from '../types';

interface DhikrCounterProps {
  state: UserData & { todayTimings: PrayerTimings | null };
  updateProgress: (id: string, delta: number) => void;
  updatePersonalProgress: (id: string, delta: number) => void;
  addPersonalDhikr: (name: string) => void;
  resetPersonalSession: (id: string) => void;
  deletePersonalDhikr: (id: string) => void;
  archiveChallenge: (id: string) => void;
  setActiveDhikr: (id: string | null) => void;
  setCurrentView: (view: any) => void;
  t: (key: string) => string;
}

const DhikrCounter: React.FC<DhikrCounterProps> = ({
  state,
  updateProgress,
  updatePersonalProgress,
  addPersonalDhikr,
  resetPersonalSession,
  deletePersonalDhikr,
  archiveChallenge,
  setActiveDhikr,
  t
}) => {
  const [activeTab, setActiveTab] = useState<'challenges' | 'personal'>('challenges');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');

  const activeChallenge = state.activeChallenges.find(c => c.id === state.activeDhikrId);

  if (activeChallenge) {
    const perc = Math.min(100, (activeChallenge.current / activeChallenge.target) * 100);
    return (
      <div className="h-full flex flex-col bg-maroon-deep text-white overflow-hidden animate-fade-in">
        <header className="px-5 pt-10 pb-4 flex justify-between items-center z-10 max-w-[720px] w-full mx-auto">
          <button
            type="button"
            onClick={() => setActiveDhikr(null)}
            aria-label={t('back')}
            className="w-11 h-11 bg-white/10 border border-gold/30 rounded-xl flex items-center justify-center text-gold-soft active:scale-95 transition-transform"
          >
            <i className="fas fa-chevron-left text-xs"></i>
          </button>
          <div className="text-right min-w-0">
            <p className="text-xs font-medium text-gold-soft">{t('dhikr')}</p>
            <h3 className="text-sm font-bold truncate max-w-[200px]">{t(activeChallenge.title)}</h3>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-8 max-w-md w-full mx-auto">
          <div className="text-center mb-10">
            <p className="arabic-font text-4xl sm:text-5xl font-bold mb-4 text-white" dir="rtl">
              {activeChallenge.arabic}
            </p>
            <p className="text-xs font-medium text-gold-soft/90">{t(activeChallenge.title)}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              if ('vibrate' in navigator) navigator.vibrate(45);
              updateProgress(activeChallenge.id, 1);
            }}
            className="w-56 h-56 rounded-full bg-white text-maroon-deep flex flex-col items-center justify-center border-4 border-gold shadow-lg transition-transform active:scale-95"
          >
            <span className="text-6xl font-bold tabular-nums tracking-tight leading-none">
              {activeChallenge.current}
            </span>
            <span className="text-xs font-semibold uppercase tracking-widest text-maroon mt-2">
              {t('tapToCount')}
            </span>
          </button>

          <div className="w-full mt-10 space-y-2.5">
            <div className="flex justify-between text-xs text-gold-soft tabular-nums">
              <span>{t('progress')}</span>
              <span className="font-semibold">{activeChallenge.current} / {activeChallenge.target} ({perc.toFixed(0)}%)</span>
            </div>
            <div className="h-2 w-full bg-black/25 rounded-full overflow-hidden">
              <div className="h-full bg-gold transition-all duration-300" style={{ width: `${perc}%` }}></div>
            </div>

            {activeChallenge.current > 0 && (
              <div className="pt-4 text-center">
                <button
                  type="button"
                  onClick={() => archiveChallenge(activeChallenge.id)}
                  className="min-h-[42px] px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-gold/30 text-xs font-semibold text-gold-soft transition-colors"
                >
                  {t('completeAndArchive')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="scroll-container px-4 sm:px-6 pt-5 pb-28 bg-ivory dark:bg-[#14080D] w-full">
      <div className="content-limit w-full space-y-5">
        <div className="grid grid-cols-2 bg-maroon-burgundy p-1 rounded-xl border border-gold/30">
          <button
            type="button"
            onClick={() => setActiveTab('challenges')}
            className={`min-h-[42px] rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'challenges' ? 'bg-gold text-maroon-deep font-bold shadow-sm' : 'text-gold-soft/85 hover:text-white'
            }`}
          >
            {t('dhikrList')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('personal')}
            className={`min-h-[42px] rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'personal' ? 'bg-gold text-maroon-deep font-bold shadow-sm' : 'text-gold-soft/85 hover:text-white'
            }`}
          >
            {t('personal')}
          </button>
        </div>

        {activeTab === 'challenges' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-up">
            {state.activeChallenges.map((c) => {
              const pct = Math.min(100, (c.current / c.target) * 100);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveDhikr(c.id)}
                  className="card-premium !p-4 min-h-[76px] flex items-center justify-between gap-3 text-left hover:border-gold active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-sm shrink-0">
                      <i className="fas fa-play"></i>
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-white text-sm truncate">{t(c.title)}</h4>
                      <p className="arabic-font text-gold-soft text-sm truncate" dir="rtl">{c.arabic}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-gold tabular-nums">
                      {c.current}/{c.target}
                    </p>
                    <div className="w-16 h-1.5 bg-black/30 rounded-full mt-1.5 overflow-hidden">
                      <div className="h-full bg-gold" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4 animate-fade-up">
            {state.personalDhikrs.length === 0 && !showAdd && (
              <div className="card-premium !p-8 text-center border-dashed border-gold/40">
                <i className="fas fa-hands-praying text-2xl text-gold mb-2"></i>
                <p className="text-sm font-semibold text-white">No custom counters yet</p>
                <p className="text-xs text-gold-soft/85 mt-1">Add your own personal dhikr counter below.</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3">
              {state.personalDhikrs.map(d => (
                <div key={d.id} className="card-premium !p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-white text-sm truncate">{d.name}</h4>
                    <p className="text-xs text-gold-soft/85 tabular-nums mt-0.5">
                      {t('daily')}: {d.dailyCount} · {t('total')}: {d.totalCount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if ('vibrate' in navigator) navigator.vibrate(25);
                        updatePersonalProgress(d.id, 1);
                      }}
                      aria-label={`Increment ${d.name}`}
                      className="w-11 h-11 bg-gold hover:bg-gold-soft text-maroon-deep rounded-xl active:scale-95 transition-all flex items-center justify-center"
                    >
                      <i className="fas fa-plus text-xs"></i>
                    </button>
                    <button
                      type="button"
                      onClick={() => resetPersonalSession(d.id)}
                      aria-label={t('resetSession')}
                      className="w-11 h-11 bg-maroon-deep text-gold-soft border border-gold/25 rounded-xl active:scale-95 transition-all flex items-center justify-center"
                    >
                      <i className="fas fa-rotate-left text-xs"></i>
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePersonalDhikr(d.id)}
                      aria-label={t('deleteDhikr')}
                      className="w-11 h-11 bg-maroon-deep text-rose-200 border border-rose-300/30 rounded-xl active:scale-95 transition-all flex items-center justify-center"
                    >
                      <i className="fas fa-trash text-xs"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {!showAdd ? (
              <button
                type="button"
                onClick={() => setShowAdd(true)}
                className="w-full min-h-[52px] border-2 border-dashed border-maroon/40 dark:border-gold/40 rounded-2xl text-maroon dark:text-gold-soft font-semibold text-xs hover:bg-maroon-soft/40 dark:hover:bg-white/5 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <i className="fas fa-plus"></i>
                <span>{t('addDhikr')}</span>
              </button>
            ) : (
              <div className="card-premium !p-4 space-y-3 animate-fade-in border-gold/40">
                <input
                  type="text"
                  placeholder={t('dhikrName')}
                  className="w-full min-h-[46px] px-4 bg-ivory dark:bg-[#14080D] rounded-xl text-sm font-medium outline-none border border-gold/30 focus:border-gold text-ink dark:text-ivory"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAdd(false)}
                    className="min-h-[44px] bg-maroon-deep text-gold-soft rounded-xl font-semibold text-xs border border-gold/25"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newName.trim()) return;
                      addPersonalDhikr(newName.trim());
                      setShowAdd(false);
                      setNewName('');
                    }}
                    className="min-h-[44px] bg-gold hover:bg-gold-soft text-maroon-deep rounded-xl font-bold text-xs"
                  >
                    Create
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DhikrCounter;
