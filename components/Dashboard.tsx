import React, { useMemo, useState, useEffect } from 'react';
import { UserData, PrayerTimings, PrayerStatus, LocationInfo } from '../types';
import { PRAYERS, HADITHS } from '../constants';

interface DashboardProps {
  state: UserData & { todayTimings: PrayerTimings | null; isExcusedToday?: boolean; locationInfo?: LocationInfo };
  setCurrentView: (view: any) => void;
  onOpenLocationModal?: () => void;
  t: (key: string) => string;
  updatePrayerStatus: (date: string, prayer: any, status: PrayerStatus) => void;
  onLogout: () => void;
}

const PRAYER_CONFIG = [
  { id: 'fajr', nameKey: 'Fajr', arabic: 'الفجر', rakat: 2, icon: 'fa-cloud-sun' },
  { id: 'dhuhr', nameKey: 'Dhuhr', arabic: 'الظهر', rakat: 4, icon: 'fa-sun' },
  { id: 'asr', nameKey: 'Asr', arabic: 'العصر', rakat: 4, icon: 'fa-cloud-sun' },
  { id: 'maghrib', nameKey: 'Maghrib', arabic: 'المغرب', rakat: 3, icon: 'fa-cloud-moon' },
  { id: 'isha', nameKey: 'Isha', arabic: 'العشاء', rakat: 4, icon: 'fa-moon' },
];

const format12Hour = (time24?: string) => {
  if (!time24) return '--:--';
  const parts = time24.split(':');
  if (parts.length < 2) return time24;
  const h = parseInt(parts[0], 10);
  const m = parts[1];
  if (isNaN(h)) return time24;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${m} ${ampm}`;
};

const Dashboard: React.FC<DashboardProps> = ({ state, setCurrentView, onOpenLocationModal, t, updatePrayerStatus, onLogout }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [menuOpenPrayer, setMenuOpenPrayer] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const todayStr = useMemo(() => currentTime.toISOString().split('T')[0], [currentTime]);
  const logs = useMemo(
    () => state.prayerLogs[todayStr] || { fajr: 'pending', dhuhr: 'pending', asr: 'pending', maghrib: 'pending', isha: 'pending' },
    [state.prayerLogs, todayStr]
  );

  const dailyHadith = useMemo(() => {
    const start = new Date(currentTime.getFullYear(), 0, 0);
    const diff = currentTime.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const dayIndex = Math.floor(diff / oneDay);
    return HADITHS[dayIndex % HADITHS.length];
  }, [currentTime]);

  const hijriDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(currentTime);
    } catch (e) {
      return "";
    }
  }, [currentTime]);

  const nextPrayer = useMemo(() => {
    if (!state.todayTimings) return null;
    const nowMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
    const timings = PRAYERS.map(p => {
      const key = (p.charAt(0).toUpperCase() + p.slice(1)) as keyof PrayerTimings;
      const [h, m] = (state.todayTimings![key] || "00:00").split(':').map(Number);
      return { name: p, minutes: h * 60 + m, time: state.todayTimings![key] };
    });
    let next = timings.find(t => t.minutes > nowMinutes);
    if (!next) next = { ...timings[0], minutes: timings[0].minutes + 1440 };
    const diff = next.minutes - nowMinutes;
    return { ...next, diffH: Math.floor(diff / 60), diffM: diff % 60 };
  }, [state.todayTimings, currentTime]);

  const completedCount = useMemo(() => {
    return PRAYERS.filter(p => logs[p as keyof typeof logs] === PrayerStatus.COMPLETED).length;
  }, [logs]);

  const handleBulkToggle = () => {
    if (state.isExcusedToday) return;
    const targetStatus = completedCount === 5 ? PrayerStatus.PENDING : PrayerStatus.COMPLETED;
    PRAYERS.forEach(p => {
      updatePrayerStatus(todayStr, p, targetStatus);
    });
  };

  const handleTogglePrayer = (p: string) => {
    if (state.isExcusedToday) return;
    const currentStatus = logs[p as keyof typeof logs] || PrayerStatus.PENDING;
    const nextStatus = currentStatus === PrayerStatus.COMPLETED ? PrayerStatus.PENDING : PrayerStatus.COMPLETED;
    updatePrayerStatus(todayStr, p, nextStatus);
  };

  const handleSetStatus = (p: string, status: PrayerStatus) => {
    if (state.isExcusedToday) return;
    updatePrayerStatus(todayStr, p, status);
    setMenuOpenPrayer(null);
  };

  const lang = state.profile.preferredLanguage || 'en';
  const hadithText = dailyHadith[lang] || dailyHadith.en;

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar scroll-container px-4 sm:px-6 pt-7 w-full">
      <div className="content-limit w-full space-y-5">
        {/* Top Greeting Header (Unpinned) */}
        <header className="flex justify-between items-center gap-3 animate-fade-up">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 bg-maroon-deep text-gold rounded-xl flex items-center justify-center border border-gold/30 shrink-0">
              <i className="fas fa-mosque text-base"></i>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-secondary dark:text-[#BFB3BA] leading-tight">
                Assalamu Alaikum
              </p>
              <h1 className="text-lg font-bold text-ink dark:text-ivory tracking-tight truncate">
                {state.profile.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentView('about')}
              aria-label={t('about')}
              className="w-11 h-11 flex items-center justify-center bg-maroon-burgundy text-gold-soft border border-gold/30 rounded-xl hover:bg-maroon transition-colors"
            >
              <i className="fas fa-circle-question text-sm"></i>
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label={t('logout')}
              className="w-11 h-11 flex items-center justify-center bg-maroon-burgundy text-gold-soft border border-gold/30 rounded-xl hover:bg-maroon transition-colors"
            >
              <i className="fas fa-power-off text-sm"></i>
            </button>
          </div>
        </header>

        {/* Date, Hijri & Azan Location Card */}
        <div className="card-premium !p-4 space-y-3 animate-fade-up stagger-1">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 bg-maroon-deep text-gold rounded-xl flex flex-col items-center justify-center shrink-0 border border-gold/35">
                <span className="text-sm font-bold leading-none tabular-nums">{currentTime.getDate()}</span>
                <span className="text-[10px] font-semibold uppercase leading-tight mt-0.5 text-gold-soft">
                  {currentTime.toLocaleString('default', { month: 'short' })}
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-white truncate">
                  {currentTime.toLocaleDateString(undefined, { weekday: 'long' })}
                </h2>
                <p className="text-xs text-gold-soft/85 tabular-nums">
                  {currentTime.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="arabic-font text-base font-bold text-gold" dir="rtl">
                {hijriDate}
              </p>
              {state.isExcusedToday && (
                <p className="text-xs font-semibold text-gold-soft mt-0.5 flex items-center justify-end gap-1">
                  <i className="fas fa-leaf text-[11px] text-gold"></i>
                  <span>{t('excused')}</span>
                </p>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-gold/20 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="flex items-center gap-2.5 min-w-0 text-left flex-1 min-h-[44px]"
            >
              <div className="w-9 h-9 rounded-lg bg-maroon-deep text-gold flex items-center justify-center shrink-0 border border-gold/30">
                <i className="fas fa-location-dot text-sm"></i>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-gold-soft/85">
                  <span>Azan Timings</span>
                  <span aria-hidden="true">·</span>
                  <span>{state.locationInfo?.source === 'gps' ? 'GPS' : 'City'}</span>
                </div>
                <p className="text-sm font-semibold text-white truncate">
                  {state.locationInfo?.city || state.profile.place || 'Detecting Location...'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenLocationModal}
              className="min-h-[40px] px-3.5 rounded-xl bg-gold hover:bg-gold-soft text-maroon-deep text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors active:scale-95 whitespace-nowrap"
            >
              <i className="fas fa-sliders text-[11px]"></i>
              <span>Change</span>
            </button>
          </div>
        </div>

        {/* Next Prayer Focus Card */}
        <section
          aria-label={t('nextPrayer')}
          className="rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 border bg-maroon-deep text-white border-gold/45 shadow-md animate-fade-up stagger-2"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-white/10 border border-gold/35 flex items-center justify-center shrink-0 text-gold">
              <i className={`fas ${state.isExcusedToday ? 'fa-leaf' : 'fa-clock'} text-lg`}></i>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gold-soft/90 mb-0.5">{t('nextPrayer')}</p>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-2xl font-bold tracking-tight capitalize text-white">
                  {nextPrayer ? t(nextPrayer.name) : '---'}
                </span>
                <span className="text-sm font-semibold text-gold tabular-nums">
                  {nextPrayer ? format12Hour(nextPrayer.time) : ''}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-black/25 border border-gold/30 rounded-xl py-2.5 px-3.5 text-center shrink-0">
            <p className="text-xs font-bold tabular-nums text-white whitespace-nowrap">
              {state.isExcusedToday ? t('excused') : `-${nextPrayer?.diffH ?? 0}h ${nextPrayer?.diffM ?? 0}m`}
            </p>
          </div>
        </section>

        {/* Daily Obligatory Prayer Tracker */}
        <section className="animate-fade-up stagger-3 space-y-3">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div>
              <h2 className="text-base font-bold text-ink dark:text-ivory tracking-tight">Prayer Tracker</h2>
              <p className="text-xs text-ink-secondary dark:text-[#BFB3BA]">
                Daily Obligatory Schedule · <span className="font-semibold text-maroon dark:text-gold-soft tabular-nums">{completedCount}/5</span>
              </p>
            </div>

            {state.isExcusedToday ? (
              <span className="text-xs font-semibold text-maroon dark:text-gold-soft flex items-center gap-1.5">
                <i className="fas fa-leaf text-gold text-xs"></i>
                <span>{t('excused')}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleBulkToggle}
                className="min-h-[40px] px-3.5 rounded-xl bg-maroon-burgundy text-white border border-gold/30 hover:bg-maroon text-xs font-semibold transition-colors active:scale-95 whitespace-nowrap"
              >
                {completedCount === 5 ? 'Reset All' : 'Mark All Done'}
              </button>
            )}
          </div>

          {/* Minimal Progress Bar */}
          {!state.isExcusedToday && (
            <div className="px-0.5">
              <div className="w-full h-2 rounded-full bg-maroon/15 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-maroon dark:bg-gold transition-all duration-300"
                  style={{ width: `${(completedCount / 5) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Prayers Vertical List */}
          <div className="space-y-2.5">
            {PRAYER_CONFIG.map((p, index) => {
              const status = logs[p.id as keyof typeof logs] || PrayerStatus.PENDING;
              const isDone = status === PrayerStatus.COMPLETED;
              const isMissed = status === PrayerStatus.MISSED;
              const isExcused = status === PrayerStatus.EXCUSED || state.isExcusedToday;
              const rawTime = state.todayTimings?.[p.id.charAt(0).toUpperCase() + p.id.slice(1) as keyof PrayerTimings] || "--:--";
              const displayTime = format12Hour(rawTime);
              const isNext = nextPrayer?.name === p.id;
              const isMenuOpen = menuOpenPrayer === p.id;

              return (
                <React.Fragment key={p.id}>
                  {/* Sunrise Reference Row after Fajr */}
                  {index === 1 && state.todayTimings?.Sunrise && (
                    <div className="px-4 py-3 rounded-2xl bg-maroon-deep/90 text-white border border-gold/30 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-white/10 text-gold flex items-center justify-center shrink-0 border border-gold/25">
                          <i className="fas fa-sun text-sm"></i>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-white">Sunrise</span>
                            <span className="arabic-font text-sm text-gold-soft" dir="rtl">الشروق</span>
                          </div>
                          <p className="text-xs text-gold-soft/80 truncate">End of Fajr window</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-gold tabular-nums shrink-0">
                        {format12Hour(state.todayTimings.Sunrise)}
                      </span>
                    </div>
                  )}

                  {/* Prayer Row Card */}
                  <div
                    className={`card-premium !p-3.5 sm:!p-4 transition-all ${
                      isDone
                        ? '!bg-maroon border-gold/75'
                        : isMissed
                        ? '!bg-maroon-deep border-rose-300/40'
                        : isNext
                        ? 'border-gold ring-2 ring-gold/45'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => !isExcused && handleTogglePrayer(p.id)}
                          disabled={isExcused}
                          aria-label={`Toggle ${p.nameKey}`}
                          className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm transition-colors shrink-0 ${
                            isDone
                              ? 'bg-gold text-maroon-deep'
                              : isMissed
                              ? 'bg-white/10 text-rose-200 border border-rose-300/30'
                              : isExcused
                              ? 'bg-white/10 text-gold-soft/70'
                              : isNext
                              ? 'bg-gold/20 text-gold border border-gold/40'
                              : 'bg-maroon-deep text-gold-soft border border-gold/25'
                          }`}
                        >
                          <i className={`fas ${isDone ? 'fa-check' : isMissed ? 'fa-xmark' : isExcused ? 'fa-leaf' : p.icon}`}></i>
                        </button>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-sm text-white capitalize leading-tight">
                              {t(p.id) || p.nameKey}
                            </h3>
                            <span className="arabic-font text-sm text-gold-soft" dir="rtl">
                              {p.arabic}
                            </span>
                            {isNext && !isExcused && (
                              <span className="text-xs font-semibold text-gold">
                                · Next
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 mt-0.5 text-xs text-gold-soft/85 tabular-nums">
                            <span className="font-semibold text-white">{displayTime}</span>
                            <span aria-hidden="true">·</span>
                            <span>{p.rakat} Rakats</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isExcused ? (
                          <span className="px-3 py-2 text-xs font-semibold text-gold-soft">
                            {t('excused')}
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleTogglePrayer(p.id)}
                              className={`min-h-[40px] px-3.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap ${
                                isDone
                                  ? 'bg-gold text-maroon-deep font-bold'
                                  : isMissed
                                  ? 'bg-white/10 text-rose-100 border border-rose-300/30'
                                  : 'bg-maroon-deep text-white border border-gold/35 hover:border-gold'
                              }`}
                            >
                              <i className={`fas ${isDone ? 'fa-check-circle' : isMissed ? 'fa-history' : 'fa-check text-gold'} text-xs`}></i>
                              <span>{isDone ? 'Prayed' : isMissed ? t('missed') : 'Pray'}</span>
                            </button>

                            <div className="relative">
                              <button
                                type="button"
                                onClick={() => setMenuOpenPrayer(isMenuOpen ? null : p.id)}
                                aria-label="Prayer status options"
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-gold-soft/85 hover:text-gold hover:bg-white/10 transition-colors"
                              >
                                <i className="fas fa-ellipsis-vertical text-xs"></i>
                              </button>

                              {isMenuOpen && (
                                <div className="absolute right-0 top-full mt-1 z-20 w-40 bg-maroon-deep rounded-xl shadow-xl border border-gold/40 py-1 text-xs animate-pop">
                                  <button
                                    type="button"
                                    onClick={() => handleSetStatus(p.id, PrayerStatus.COMPLETED)}
                                    className="w-full min-h-[40px] text-left px-3.5 py-2 flex items-center gap-2 hover:bg-white/10 text-gold-soft font-semibold"
                                  >
                                    <i className="fas fa-check text-gold"></i>
                                    <span>Mark Done</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSetStatus(p.id, PrayerStatus.MISSED)}
                                    className="w-full min-h-[40px] text-left px-3.5 py-2 flex items-center gap-2 hover:bg-white/10 text-rose-200 font-semibold"
                                  >
                                    <i className="fas fa-xmark"></i>
                                    <span>Mark Missed</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSetStatus(p.id, PrayerStatus.PENDING)}
                                    className="w-full min-h-[40px] text-left px-3.5 py-2 flex items-center gap-2 hover:bg-white/10 text-white/80 font-medium"
                                  >
                                    <i className="fas fa-rotate-left"></i>
                                    <span>Reset Status</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => setCurrentView('prayer')}
              className="min-h-[44px] px-4 text-xs font-semibold text-maroon dark:text-gold-soft hover:underline inline-flex items-center gap-1.5"
            >
              <span>View Full Month Calendar & Qada</span>
              <i className="fas fa-arrow-right text-[10px]"></i>
            </button>
          </div>
        </section>

        {/* Daily Hadith Card */}
        <section className="card-premium !p-5 animate-fade-up stagger-4 border-gold/35">
          <div className="flex items-center justify-between gap-2 mb-3 text-xs">
            <span className="font-semibold text-gold">{t('hadithTitle')}</span>
            <span className="text-gold-soft/80">{dailyHadith.reference}</span>
          </div>
          <p className="arabic-font text-xl font-bold text-white text-center leading-relaxed" dir="rtl">
            {dailyHadith.arabic}
          </p>
          <p className="text-xs sm:text-sm text-[#F2E6EA] leading-relaxed text-center mt-2.5">
            "{hadithText}"
          </p>
        </section>

        {/* Quick Worship Tools Grid */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3 pb-4 animate-fade-up stagger-5">
          <button
            type="button"
            onClick={() => setCurrentView('quran')}
            className="card-premium !p-4 min-h-[84px] flex items-center gap-3 text-left hover:border-gold active:scale-[0.98]"
          >
            <div className="w-10 h-10 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-lg shrink-0">
              <i className="fas fa-book-quran"></i>
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-white truncate">{t('quran')}</h3>
              <p className="text-xs text-gold-soft/85 truncate">
                {state.quranProgress.surah
                  ? `${state.quranProgress.surah}${state.quranProgress.page ? ` · p.${state.quranProgress.page}` : ''}`
                  : 'Log reading'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('qibla')}
            className="card-premium !p-4 min-h-[84px] flex items-center gap-3 text-left hover:border-gold active:scale-[0.98]"
          >
            <div className="w-10 h-10 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-lg shrink-0">
              <i className="fas fa-compass"></i>
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-white truncate">{t('qibla')}</h3>
              <p className="text-xs text-gold-soft/85 truncate">Direction</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('fasting')}
            className="card-premium !p-4 min-h-[84px] flex items-center gap-3 text-left hover:border-gold active:scale-[0.98]"
          >
            <div className="w-10 h-10 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-lg shrink-0">
              <i className="fas fa-moon"></i>
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-white truncate">{t('fasting')}</h3>
              <p className="text-xs text-gold-soft/85 truncate">Ramadan & Sunnah</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView(state.profile.sex === 'female' ? 'women' : 'dhikr')}
            className="card-premium !p-4 min-h-[84px] flex items-center gap-3 text-left hover:border-gold active:scale-[0.98]"
          >
            <div className="w-10 h-10 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-lg shrink-0">
              <i className={`fas ${state.profile.sex === 'female' ? 'fa-leaf' : 'fa-hands-praying'}`}></i>
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-white truncate">
                {state.profile.sex === 'female' ? t('womensSpace') : t('dhikr')}
              </h3>
              <p className="text-xs text-gold-soft/85 truncate">
                {state.profile.sex === 'female' ? t('haydMode') : `${state.dhikrCount} total`}
              </p>
            </div>
          </button>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;