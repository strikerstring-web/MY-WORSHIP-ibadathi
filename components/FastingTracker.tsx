import React from 'react';
import { UserData, FastingLog, PrayerTimings } from '../types';

interface FastingTrackerProps {
  state: UserData & { todayTimings: PrayerTimings | null; isExcusedToday?: boolean };
  updateFasting: (date: string, log: FastingLog) => void;
  setCurrentView: (view: any) => void;
  t: (key: string) => string;
}

const FastingTracker: React.FC<FastingTrackerProps> = ({ state, updateFasting, setCurrentView, t }) => {
  const ramadanDays = Array.from({ length: 30 }, (_, i) => i + 1);
  const year = '1446H';

  const getLog = (day: number) => state.fastingLogs[`ramadan-${year}-${day}`] || { status: 'none', type: 'ramadan' };

  const toggle = (day: number) => {
    const current = getLog(day);
    let next: FastingLog['status'] = 'none';

    if (current.status === 'none') next = 'completed';
    else if (current.status === 'completed') next = 'missed';
    else next = 'none';

    updateFasting(`ramadan-${year}-${day}`, { status: next, type: 'ramadan' });
  };

  const stats = ramadanDays.reduce((acc, d) => {
    const l = getLog(d);
    if (l.status === 'completed') acc.c++;
    if (l.status === 'missed' || l.status === 'excused') acc.m++;
    return acc;
  }, { c: 0, m: 0 });

  return (
    <div className="flex flex-col h-full bg-ivory dark:bg-[#14080D] overflow-hidden view-transition">
      {/* Deep Maroon Header */}
      <header className="bg-maroon-deep text-white px-4 sm:px-6 pt-10 pb-5 shrink-0 border-b border-gold/25">
        <div className="content-limit flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setCurrentView(null)}
              aria-label={t('back')}
              className="w-11 h-11 rounded-xl bg-white/10 border border-gold/25 flex items-center justify-center text-white hover:bg-white/15 active:scale-95 transition-all shrink-0"
            >
              <i className="fas fa-chevron-left text-xs"></i>
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight truncate">{t('fasting') || 'Holy Fasting'}</h1>
              <p className="text-xs text-gold-soft/85 truncate">Ramadan {year} · 30-Day Tracker</p>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-gold/25 flex items-center justify-center text-gold shrink-0">
            <i className="fas fa-moon text-sm"></i>
          </div>
        </div>
      </header>

      <div className="scroll-container px-4 sm:px-6 pt-5 pb-24 w-full">
        <div className="content-limit space-y-5">
          {/* Summary Card */}
          <div className="rounded-2xl p-5 bg-maroon-deep text-white border border-gold/35 flex items-center justify-around gap-4 animate-fade-up">
            <div className="text-center flex-1">
              <p className="text-3xl font-bold text-gold tabular-nums">{stats.c}</p>
              <p className="text-xs font-medium text-gold-soft/90 mt-0.5">{t('completed')}</p>
            </div>
            <div className="h-10 w-px bg-gold/25 shrink-0"></div>
            <div className="text-center flex-1">
              <p className="text-3xl font-bold text-white tabular-nums">{stats.m}</p>
              <p className="text-xs font-medium text-gold-soft/90 mt-0.5">Qada Required</p>
            </div>
          </div>

          {/* Section Title + Excuse Context */}
          <div className="flex items-center justify-between gap-3 px-0.5">
            <div>
              <h2 className="text-sm font-bold text-ink dark:text-ivory">Ramadan {year} Progress</h2>
              <p className="text-xs text-ink-secondary dark:text-[#BFB3BA]">Tap a day to cycle: Done · Missed · Clear</p>
            </div>
            {state.isExcusedToday && (
              <div className="text-right shrink-0">
                <p className="text-xs font-semibold text-maroon dark:text-gold-soft flex items-center justify-end gap-1.5">
                  <i className="fas fa-leaf text-gold text-xs"></i>
                  <span>Excuse Active</span>
                </p>
                <p className="text-[11px] text-ink-secondary dark:text-[#BFB3BA]">Mark as Missed for Qada</p>
              </div>
            )}
          </div>

          {/* 30-Day Grid (Maroon Cards) */}
          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5 animate-fade-up stagger-1">
            {ramadanDays.map(d => {
              const log = getLog(d);
              const isCompleted = log.status === 'completed';
              const isMissed = log.status === 'missed' || log.status === 'excused';

              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggle(d)}
                  aria-label={`Day ${d}: ${isCompleted ? t('completed') : isMissed ? 'Qada Required' : 'Unmarked'}`}
                  className={`min-h-[60px] rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                    isCompleted
                      ? 'bg-maroon border-gold ring-1 ring-gold/60 text-white shadow-sm'
                      : isMissed
                      ? 'bg-maroon-deep border-rose-300/45 text-rose-100'
                      : 'bg-maroon-burgundy dark:bg-[#3A0A19] border-gold/25 text-white hover:border-gold/70'
                  }`}
                >
                  <span className="text-sm font-bold tabular-nums leading-none">{d}</span>
                  <i
                    className={`fas text-[11px] ${
                      isCompleted
                        ? 'fa-check text-gold'
                        : isMissed
                        ? 'fa-history text-rose-200'
                        : 'fa-moon text-gold-soft/50'
                    }`}
                  ></i>
                </button>
              );
            })}
          </div>

          {/* Fasting Rules Card */}
          <div className="card-premium !p-5 space-y-4 animate-fade-up stagger-2">
            <h3 className="text-sm font-bold text-white">Ramadan Fasting Rules</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center shrink-0">
                  <i className="fas fa-check text-xs"></i>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white">Completed Fast</p>
                  <p className="text-xs text-[#F2E6EA] leading-relaxed mt-0.5">
                    Fasts observed from dawn to sunset. Reward multiplied by 10 to 700 times. Alhamdulillah.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-3 border-t border-gold/20">
                <div className="w-10 h-10 rounded-xl bg-maroon-deep text-gold-soft border border-gold/30 flex items-center justify-center shrink-0">
                  <i className="fas fa-history text-xs"></i>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white">Missed / Excused (Qada)</p>
                  <p className="text-xs text-[#F2E6EA] leading-relaxed mt-0.5">
                    Days missed due to travel, illness, or Hayd/Nifas. These must be marked as Missed and made up before the next Ramadan.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-ink-secondary dark:text-[#BFB3BA] px-4 leading-relaxed">
            "The fast is for Me and I will give the reward for it." — Hadith Qudsi
          </p>
        </div>
      </div>
    </div>
  );
};

export default FastingTracker;