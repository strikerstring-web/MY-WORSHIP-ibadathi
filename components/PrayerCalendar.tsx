import React, { useState, useMemo } from 'react';
import { UserData, PrayerStatus, PrayerTimings, FastingLog } from '../types';
import { PRAYERS } from '../constants';

interface PrayerCalendarProps {
  state: UserData & { todayTimings: PrayerTimings | null };
  updatePrayerStatus: (date: string, prayer: any, status: PrayerStatus) => void;
  setCurrentView: (view: any) => void;
  t: (key: string) => string;
}

const PrayerCalendar: React.FC<PrayerCalendarProps> = ({ state, updatePrayerStatus, t }) => {
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => new Date().toISOString().split('T')[0]);

  const month = viewDate.getMonth();
  const year = viewDate.getFullYear();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const isFemale = state.profile.sex === 'female';

  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const d = i + 1;
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  });

  const getDayWorshipData = (date: string) => {
    const log = state.prayerLogs[date] || {};
    const excused = isFemale && state.healthPeriods.some(p => {
      const d = new Date(date).setHours(0, 0, 0, 0);
      const s = new Date(p.start).setHours(0, 0, 0, 0);
      const e = p.end ? new Date(p.end).setHours(23, 59, 59, 999) : new Date().getTime() + 86400000000;
      return d >= s && d <= e;
    });

    const fasting = Object.entries(state.fastingLogs).find(([k]) => k.includes(date))?.[1] as FastingLog | undefined;
    const dhikrDone = state.dhikrHistory.some(h => h.date.startsWith(date));
    const quranDone = state.quranProgress.lastUpdated.startsWith(date);

    return {
      fardCount: PRAYERS.filter(p => log[p] === PrayerStatus.COMPLETED).length,
      missedCount: PRAYERS.filter(p => log[p] === PrayerStatus.MISSED).length,
      isFasting: fasting?.status === 'completed',
      dhikrDone,
      quranDone,
      excused
    };
  };

  const selectedData = useMemo(() => getDayWorshipData(selectedDateStr), [selectedDateStr, state, isFemale]);

  const handleStatusChange = (prayer: string, status: PrayerStatus) => {
    updatePrayerStatus(selectedDateStr, prayer, status);
    if ('vibrate' in navigator) navigator.vibrate(40);
  };

  const monthName = viewDate.toLocaleString('default', { month: 'long' });
  const formattedSelectedDate = useMemo(() => {
    const [sy, sm, sd] = selectedDateStr.split('-').map(Number);
    if (!sy || !sm || !sd) return selectedDateStr;
    return new Date(sy, sm - 1, sd).toLocaleDateString(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'short'
    });
  }, [selectedDateStr]);

  return (
    <div className="flex flex-col h-full bg-ivory dark:bg-[#14080D] overflow-hidden view-transition">
      {/* Deep Maroon Header */}
      <header className="px-5 pt-10 pb-4 bg-maroon-deep text-white shrink-0 border-b border-gold/25">
        <div className="content-limit">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight leading-none text-white">
                {monthName}
              </h1>
              <p className="text-xs font-medium text-gold-soft/85 mt-1 tabular-nums">
                {year} · {t('qadah')}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="w-11 h-11 bg-white/10 rounded-xl flex items-center justify-center border border-gold/25 active:scale-95 transition-all hover:bg-white/15"
                aria-label="Previous Month"
              >
                <i className="fas fa-chevron-left text-xs text-gold-soft"></i>
              </button>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="w-11 h-11 bg-white/10 rounded-xl flex items-center justify-center border border-gold/25 active:scale-95 transition-all hover:bg-white/15"
                aria-label="Next Month"
              >
                <i className="fas fa-chevron-right text-xs text-gold-soft"></i>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-gold-soft/75">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-5 pb-28 no-scrollbar">
        <div className="content-limit w-full space-y-6">
          {/* Calendar Grid (Maroon Day Cards) */}
          <div className="grid grid-cols-7 gap-2 animate-fade-up">
            {Array(firstDay).fill(null).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {days.map(d => {
              const data = getDayWorshipData(d);
              const isSelected = selectedDateStr === d;
              const isToday = d === new Date().toISOString().split('T')[0];

              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDateStr(d)}
                  className={`relative aspect-square rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                    isSelected
                      ? 'border-gold bg-maroon text-white shadow-md ring-2 ring-gold/60'
                      : data.excused
                      ? 'bg-maroon-deep border-gold/30 text-gold-soft'
                      : isToday
                      ? 'border-gold bg-maroon-burgundy text-gold font-bold ring-1 ring-gold/50'
                      : 'bg-maroon-burgundy dark:bg-[#3A0A19] border-gold/20 text-white hover:border-gold/70'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-bold tabular-nums leading-none">
                    {parseInt(d.split('-')[2], 10)}
                  </span>

                  <div className="flex justify-center gap-1 h-1.5 items-center">
                    {data.excused ? (
                      <i className="fas fa-leaf text-[8px] text-gold-soft"></i>
                    ) : (
                      <>
                        {data.fardCount > 0 && (
                          <span className="w-1.5 h-1.5 rounded-full bg-gold"></span>
                        )}
                        {data.missedCount > 0 && (
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-300"></span>
                        )}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Daily Worship Details Card */}
          <div className="card-premium !p-5 sm:!p-6 animate-fade-up stagger-1">
            <div className="flex justify-between items-center gap-3 mb-5 pb-4 border-b border-gold/20">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-white tracking-tight truncate">
                  {formattedSelectedDate}
                </h2>
                <p className="text-xs text-gold-soft/85 mt-0.5">
                  Daily Worship Log · <span className="font-semibold text-gold tabular-nums">{selectedData.fardCount}/5</span>
                </p>
              </div>

              {selectedData.excused && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-soft shrink-0">
                  <i className="fas fa-leaf text-gold text-xs"></i>
                  <span>{t('excused')}</span>
                </div>
              )}
            </div>

            {/* Individual Prayer Rows */}
            <div className="space-y-2.5">
              {PRAYERS.map((p) => {
                const log = state.prayerLogs[selectedDateStr] || {};
                const status = selectedData.excused ? PrayerStatus.EXCUSED : (log[p] || PrayerStatus.PENDING);

                const isCompleted = status === PrayerStatus.COMPLETED;
                const isMissed = status === PrayerStatus.MISSED;
                const isExcused = status === PrayerStatus.EXCUSED;
                const isPending = status === PrayerStatus.PENDING;

                return (
                  <div
                    key={p}
                    className={`p-3.5 rounded-2xl border transition-colors flex items-center justify-between gap-3 ${
                      isCompleted
                        ? 'border-gold/60 bg-maroon'
                        : isMissed
                        ? 'border-rose-300/35 bg-maroon-deep'
                        : 'border-gold/20 bg-maroon-deep/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm shrink-0 ${
                          isCompleted
                            ? 'bg-gold text-maroon-deep'
                            : isMissed
                            ? 'bg-white/10 text-rose-200 border border-rose-300/30'
                            : isExcused
                            ? 'bg-white/10 text-gold-soft'
                            : 'bg-maroon-deep text-gold-soft border border-gold/25'
                        }`}
                      >
                        <i
                          className={`fas ${
                            isCompleted
                              ? 'fa-check'
                              : isMissed
                              ? 'fa-xmark'
                              : isExcused
                              ? 'fa-leaf'
                              : 'fa-clock'
                          }`}
                        ></i>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold capitalize text-white leading-tight truncate">
                          {t(p)}
                        </p>
                        <p
                          className={`text-xs font-medium mt-0.5 ${
                            isCompleted
                              ? 'text-gold'
                              : isMissed
                              ? 'text-rose-200'
                              : 'text-gold-soft/80'
                          }`}
                        >
                          {isCompleted
                            ? t('completed')
                            : isMissed
                            ? `${t('missed')} · Qada`
                            : isExcused
                            ? t('excused')
                            : t('pending')}
                        </p>
                      </div>
                    </div>

                    {!isExcused && (
                      <div className="flex gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(p, PrayerStatus.COMPLETED)}
                          aria-label={`Mark ${p} completed`}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 ${
                            isCompleted
                              ? 'bg-gold text-maroon-deep shadow-sm'
                              : 'bg-maroon-deep border border-gold/25 text-gold-soft hover:border-gold'
                          }`}
                        >
                          <i className="fas fa-check text-xs"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(p, PrayerStatus.MISSED)}
                          aria-label={`Mark ${p} missed`}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 ${
                            isMissed
                              ? 'bg-rose-200 text-maroon-deep shadow-sm'
                              : 'bg-maroon-deep border border-gold/25 text-gold-soft hover:border-rose-300'
                          }`}
                        >
                          <i className="fas fa-xmark text-xs"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(p, PrayerStatus.PENDING)}
                          aria-label={`Reset ${p}`}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 ${
                            isPending
                              ? 'bg-white/20 text-white border border-gold/35'
                              : 'bg-maroon-deep border border-gold/25 text-gold-soft/80 hover:text-white'
                          }`}
                        >
                          <i className="fas fa-rotate-left text-xs"></i>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Day Quick Summary */}
            <div className="mt-6 pt-5 border-t border-gold/20 grid grid-cols-4 gap-2 text-center">
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 border ${selectedData.fardCount === 5 ? 'bg-gold text-maroon-deep border-gold' : 'bg-maroon-deep text-gold-soft border-gold/25'}`}>
                  <i className="fas fa-check-double text-xs"></i>
                </div>
                <span className="text-[11px] font-medium text-gold-soft/85 truncate max-w-full">{t('fard')}</span>
                <p className="text-xs font-bold text-white tabular-nums">{selectedData.fardCount}/5</p>
              </div>
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 border ${selectedData.isFasting ? 'bg-gold text-maroon-deep border-gold' : 'bg-maroon-deep text-gold-soft border-gold/25'}`}>
                  <i className="fas fa-moon text-xs"></i>
                </div>
                <span className="text-[11px] font-medium text-gold-soft/85 truncate max-w-full">{t('fasting')}</span>
                <p className="text-xs font-bold text-white">{selectedData.isFasting ? 'Yes' : 'No'}</p>
              </div>
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 border ${selectedData.quranDone ? 'bg-gold text-maroon-deep border-gold' : 'bg-maroon-deep text-gold-soft border-gold/25'}`}>
                  <i className="fas fa-book-quran text-xs"></i>
                </div>
                <span className="text-[11px] font-medium text-gold-soft/85 truncate max-w-full">{t('quran')}</span>
                <p className="text-xs font-bold text-white">{selectedData.quranDone ? 'Yes' : 'No'}</p>
              </div>
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 border ${selectedData.dhikrDone ? 'bg-gold text-maroon-deep border-gold' : 'bg-maroon-deep text-gold-soft border-gold/25'}`}>
                  <i className="fas fa-hands-praying text-xs"></i>
                </div>
                <span className="text-[11px] font-medium text-gold-soft/85 truncate max-w-full">{t('dhikr')}</span>
                <p className="text-xs font-bold text-white">{selectedData.dhikrDone ? 'Yes' : 'No'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrayerCalendar;