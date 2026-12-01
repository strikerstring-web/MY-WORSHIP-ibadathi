import React, { useMemo, useState, useRef } from 'react';
import { UserData, PrayerStatus, PrayerReminder, FastingLog, AlarmSettings, UserProfile, Language } from '../types';
import { PRAYERS, PRAYER_METHODS, BUILTIN_ALARM_SOUNDS } from '../constants';

interface MyAccountProps {
  state: UserData;
  setCurrentView: (view: any) => void;
  t: (key: string) => string;
  onLogout: () => void;
  toggleTheme: () => void;
  toggleEcoMode: () => void;
  toggleNotifications: () => void;
  updatePrayerReminder: (prayer: string, time: string, enabled: boolean) => void;
  setCalculationMethod: (method: number) => void;
  refreshTimings: () => void;
  updateAlarmSettings: (cfg: Partial<AlarmSettings>) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
}

type Period = 'weekly' | 'monthly' | 'yearly';

const MyAccount: React.FC<MyAccountProps> = ({
  state, setCurrentView, t, onLogout, toggleTheme, toggleEcoMode,
  toggleNotifications, updatePrayerReminder, setCalculationMethod, refreshTimings, updateAlarmSettings, updateProfile
}) => {
  const [activePeriod, setActivePeriod] = useState<Period>('weekly');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: state.profile.name,
    age: state.profile.age.toString(),
    place: state.profile.place,
    preferredLanguage: state.profile.preferredLanguage
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const alarmCfg = state.settings.alarm || {
    ringtoneId: 'azan_makkah',
    customRingtoneData: null,
    vibrationEnabled: true,
    autoAlarmEnabled: true
  };

  const stats = useMemo(() => {
    let totalFard = 0, completedFard = 0;
    Object.values(state.prayerLogs).forEach(log => {
      Object.values(log).forEach(status => {
        totalFard++;
        if (status === PrayerStatus.COMPLETED) completedFard++;
      });
    });
    const ratio = totalFard > 0 ? (completedFard / totalFard) : 0;
    let level = 'levelBeginner', icon = 'fa-seedling';
    if (ratio >= 0.9) { level = 'levelElite'; icon = 'fa-crown'; }
    else if (ratio >= 0.7) { level = 'levelAdvanced'; icon = 'fa-shield-heart'; }
    else if (ratio >= 0.4) { level = 'levelConsistent'; icon = 'fa-leaf'; }
    return { ratio, level, icon };
  }, [state.prayerLogs]);

  const periodStats = useMemo(() => {
    const now = new Date();
    const days = activePeriod === 'weekly' ? 7 : activePeriod === 'monthly' ? 30 : 365;
    const dateRange = Array.from({ length: days }, (_, i) => {
      const d = new Date();
      d.setDate(now.getDate() - i);
      return d.toISOString().split('T')[0];
    });
    let fardComp = 0, sunnahDays = 0, fastingComp = 0, dhikrDays = 0;
    dateRange.forEach(date => {
      const fLog = state.prayerLogs[date];
      if (fLog) PRAYERS.forEach(p => { if (fLog[p] === PrayerStatus.COMPLETED) fardComp++; });
      if (state.sunnahLogs[date]?.length > 0) sunnahDays++;
      const fastLog = Object.entries(state.fastingLogs).find(([k]) => k.includes(date))?.[1] as FastingLog | undefined;
      if (fastLog?.status === 'completed') fastingComp++;
    });
    const dhikrHistoryInRange = state.dhikrHistory.filter(h => dateRange.includes(h.date.split('T')[0]));
    dhikrDays = new Set(dhikrHistoryInRange.map(h => h.date.split('T')[0])).size;
    return {
      fard: Math.min(100, (fardComp / (days * 5)) * 100),
      sunnah: Math.min(100, (sunnahDays / days) * 100),
      fasting: Math.min(100, (fastingComp / (activePeriod === 'yearly' ? 30 : days)) * 100),
      dhikr: Math.min(100, (dhikrDays / days) * 100)
    };
  }, [activePeriod, state]);

  const isDark = state.settings.theme === 'dark';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const data = event.target?.result as string;
      updateAlarmSettings({ ringtoneId: 'custom', customRingtoneData: data });
    };
    reader.readAsDataURL(file);
  };

  const testAlarm = () => {
    let url = '';
    if (alarmCfg.ringtoneId === 'custom' && alarmCfg.customRingtoneData) {
      url = alarmCfg.customRingtoneData;
    } else {
      url = BUILTIN_ALARM_SOUNDS.find(s => s.id === alarmCfg.ringtoneId)?.url || '';
    }
    if (url) {
      const audio = new Audio(url);
      audio.play().catch(e => console.warn("Audio preview blocked", e));
      setTimeout(() => audio.pause(), 3000);
    }
    if (alarmCfg.vibrationEnabled && "vibrate" in navigator) {
      navigator.vibrate([200, 100, 200]);
    }
  };

  const handleProfileSave = () => {
    updateProfile({
      name: profileForm.name,
      age: parseInt(profileForm.age) || state.profile.age,
      place: profileForm.place,
      preferredLanguage: profileForm.preferredLanguage as Language
    });
    setIsEditingProfile(false);
  };

  const ProgressStat = ({ label, value, barClass, icon }: { label: string; value: number; barClass: string; icon: string }) => (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <i className={`fas ${icon} text-gold text-xs`}></i>
          <span className="text-xs font-semibold text-white truncate">{label}</span>
        </div>
        <span className="text-xs font-bold text-gold tabular-nums shrink-0">{value.toFixed(0)}%</span>
      </div>
      <div className="h-2 w-full bg-black/30 rounded-full overflow-hidden">
        <div className={`h-full ${barClass} rounded-full transition-all duration-700 ease-out`} style={{ width: `${value}%` }}></div>
      </div>
    </div>
  );

  return (
    <div className="scroll-container px-4 sm:px-6 pt-8 w-full">
      <div className="content-limit space-y-6 pb-8">
        {/* Top Profile Header */}
        <header className="flex items-center justify-between gap-3 animate-fade-up">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0">
              <div className="w-14 h-14 bg-maroon-deep text-gold rounded-2xl flex items-center justify-center text-2xl border border-gold/35">
                <i className="fas fa-user"></i>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingProfile(!isEditingProfile)}
                aria-label="Edit profile"
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-maroon text-white rounded-lg flex items-center justify-center text-[10px] border-2 border-ivory dark:border-[#14080D] active:scale-90 transition-transform"
              >
                <i className={`fas ${isEditingProfile ? 'fa-times' : 'fa-pen'}`}></i>
              </button>
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-ink dark:text-ivory tracking-tight truncate">{state.profile.name}</h1>
              <p className="text-xs text-ink-secondary dark:text-[#BFB3BA] truncate">
                @{state.profile.username}{state.profile.place ? ` · ${state.profile.place}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            aria-label={t('logout')}
            className="w-11 h-11 bg-maroon-burgundy text-gold-soft rounded-xl flex items-center justify-center border border-gold/30 hover:bg-maroon active:scale-95 transition-all shrink-0"
          >
            <i className="fas fa-power-off text-sm"></i>
          </button>
        </header>

        {/* Edit Profile Form OR Commitment Card */}
        {isEditingProfile ? (
          <div className="card-premium !p-5 space-y-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-gold">Edit Profile</h2>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="text-xs font-medium text-gold-soft/85 hover:text-white"
              >
                {t('close')}
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-gold-soft block">{t('fullName')}</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full min-h-[46px] px-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-semibold text-ink dark:text-ivory outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gold-soft block">{t('age')}</label>
                  <input
                    type="number"
                    value={profileForm.age}
                    onChange={e => setProfileForm({ ...profileForm, age: e.target.value })}
                    className="w-full min-h-[46px] px-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-semibold text-ink dark:text-ivory outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gold-soft block">{t('place')}</label>
                  <input
                    type="text"
                    value={profileForm.place}
                    onChange={e => setProfileForm({ ...profileForm, place: e.target.value })}
                    className="w-full min-h-[46px] px-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-semibold text-ink dark:text-ivory outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-gold-soft block">Preferred Language</label>
                <div className="relative">
                  <select
                    value={profileForm.preferredLanguage}
                    onChange={e => setProfileForm({ ...profileForm, preferredLanguage: e.target.value as Language })}
                    className="w-full min-h-[46px] px-3.5 pr-9 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-semibold text-ink dark:text-ivory outline-none appearance-none"
                  >
                    <option value="en">English</option>
                    <option value="ar">العربية</option>
                    <option value="ml">മലയാളം</option>
                    <option value="ta">தமிழ்</option>
                  </select>
                  <i className="fas fa-chevron-down absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-maroon dark:text-gold pointer-events-none"></i>
                </div>
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleProfileSave}
                className="flex-1 min-h-[46px] bg-gold hover:bg-gold-soft text-maroon-deep rounded-xl font-bold text-sm transition-colors active:scale-[0.99]"
              >
                {t('save')}
              </button>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-5 min-h-[46px] bg-maroon-deep border border-gold/25 text-gold-soft rounded-xl font-semibold text-sm active:scale-[0.99]"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl p-5 bg-maroon-deep text-white border border-gold/35 flex items-center gap-4 animate-fade-up stagger-1">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl bg-white/10 border border-gold/30 text-gold shrink-0">
              <i className={`fas ${stats.icon}`}></i>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gold-soft/90">{t('consistency')}</p>
              <h2 className="text-xl font-bold tracking-tight text-white truncate">{t(stats.level)}</h2>
              <p className="text-xs text-gold-soft/85 mt-0.5 tabular-nums">{(stats.ratio * 100).toFixed(0)}% Commitment</p>
            </div>
          </div>
        )}

        {/* Progress Overview */}
        <section className="space-y-3 animate-fade-up stagger-2">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h2 className="text-sm font-bold text-ink dark:text-ivory">Progress Overview</h2>
            <div className="flex bg-maroon-burgundy border border-gold/30 p-1 rounded-xl">
              {(['weekly', 'monthly', 'yearly'] as Period[]).map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setActivePeriod(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    activePeriod === p
                      ? 'bg-gold text-maroon-deep font-bold'
                      : 'text-gold-soft/85 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="card-premium !p-5 space-y-4">
            <ProgressStat label={t('fard')} value={periodStats.fard} barClass="bg-gold" icon="fa-kaaba" />
            <ProgressStat label={t('sunnah')} value={periodStats.sunnah} barClass="bg-gold-soft" icon="fa-sun" />
            <ProgressStat label={t('fasting')} value={periodStats.fasting} barClass="bg-gold" icon="fa-moon" />
            <ProgressStat label={t('dhikr')} value={periodStats.dhikr} barClass="bg-gold-soft" icon="fa-hands-praying" />
          </div>
        </section>

        {/* Alarm Settings */}
        <section className="space-y-3 animate-fade-up stagger-3">
          <h2 className="text-sm font-bold text-ink dark:text-ivory px-0.5">{t('alarmSettings')}</h2>
          <div className="card-premium !p-5 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold text-sm text-white">{t('autoAlarm')}</h3>
                <p className="text-xs text-gold-soft/85">Automatic Azan Alerts</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alarmCfg.autoAlarmEnabled}
                onClick={() => updateAlarmSettings({ autoAlarmEnabled: !alarmCfg.autoAlarmEnabled })}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                  alarmCfg.autoAlarmEnabled ? 'bg-gold' : 'bg-black/35'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    alarmCfg.autoAlarmEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                ></div>
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gold-soft block">{t('ringtone')}</label>
              <div className="relative">
                <select
                  value={alarmCfg.ringtoneId}
                  onChange={(e) => updateAlarmSettings({ ringtoneId: e.target.value })}
                  className="w-full min-h-[46px] px-3.5 pr-9 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-semibold text-ink dark:text-ivory appearance-none outline-none"
                >
                  {BUILTIN_ALARM_SOUNDS.map(s => (
                    <option key={s.id} value={s.id} className="bg-white dark:bg-[#1F0E16]">
                      {s.name}
                    </option>
                  ))}
                  <option value="custom" className="bg-white dark:bg-[#1F0E16]">
                    Custom Ringtone
                  </option>
                </select>
                <i className="fas fa-chevron-down absolute right-3.5 top-1/2 -translate-y-1/2 text-maroon dark:text-gold pointer-events-none text-xs"></i>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3 bg-maroon-deep text-gold-soft rounded-xl font-semibold text-xs border border-gold/30 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                <i className="fas fa-file-audio"></i>
                <span className="truncate">{t('customRingtone')}</span>
              </button>
              <button
                type="button"
                onClick={testAlarm}
                className="min-h-[44px] px-3 bg-gold hover:bg-gold-soft text-maroon-deep rounded-xl font-bold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                <i className="fas fa-play"></i>
                <span className="truncate">{t('testAlarm')}</span>
              </button>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="audio/*" className="hidden" />

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-gold/20">
              <div className="min-w-0">
                <h3 className="font-semibold text-sm text-white">{t('vibration')}</h3>
                <p className="text-xs text-gold-soft/85">Haptic Feedback</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alarmCfg.vibrationEnabled}
                onClick={() => updateAlarmSettings({ vibrationEnabled: !alarmCfg.vibrationEnabled })}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                  alarmCfg.vibrationEnabled ? 'bg-gold' : 'bg-black/35'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    alarmCfg.vibrationEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                ></div>
              </button>
            </div>
          </div>
        </section>

        {/* Calculation Method & Location */}
        <section className="space-y-3 animate-fade-up stagger-4">
          <h2 className="text-sm font-bold text-ink dark:text-ivory px-0.5">{t('calcMethod')}</h2>
          <div className="card-premium !p-5 space-y-4">
            <div className="relative">
              <select
                value={state.settings.calculationMethod || 3}
                onChange={(e) => setCalculationMethod(parseInt(e.target.value))}
                className="w-full min-h-[46px] px-3.5 pr-9 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-semibold text-ink dark:text-ivory appearance-none outline-none"
              >
                {PRAYER_METHODS.map(m => (
                  <option key={m.id} value={m.id} className="bg-white dark:bg-[#1F0E16]">
                    {m.name}
                  </option>
                ))}
              </select>
              <i className="fas fa-chevron-down absolute right-3.5 top-1/2 -translate-y-1/2 text-maroon dark:text-gold pointer-events-none text-xs"></i>
            </div>
            <button
              type="button"
              onClick={refreshTimings}
              className="w-full min-h-[48px] bg-gold hover:bg-gold-soft text-maroon-deep rounded-xl font-bold text-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              <i className="fas fa-location-dot"></i>
              <span>{t('locationRefresh')}</span>
            </button>
          </div>
        </section>

        {/* Preferences */}
        <section className="space-y-3 animate-fade-up stagger-5">
          <h2 className="text-sm font-bold text-ink dark:text-ivory px-0.5">Preferences</h2>

          <button
            type="button"
            onClick={toggleTheme}
            className="card-premium w-full flex items-center justify-between gap-3 !p-4 text-left"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center text-base shrink-0">
                <i className={`fas ${isDark ? 'fa-moon' : 'fa-sun'}`}></i>
              </div>
              <div className="min-w-0">
                <span className="font-semibold text-sm text-white block truncate">
                  {isDark ? 'Dark Theme' : 'Light Theme'}
                </span>
                <p className="text-xs text-gold-soft/85">Visual Appearance</p>
              </div>
            </div>
            <div className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${isDark ? 'bg-gold' : 'bg-black/35'}`}>
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${isDark ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </div>
          </button>

          <button
            type="button"
            onClick={toggleNotifications}
            className="card-premium w-full flex items-center justify-between gap-3 !p-4 text-left"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center text-base shrink-0">
                <i className={`fas ${state.settings.notificationsEnabled ? 'fa-bell' : 'fa-bell-slash'}`}></i>
              </div>
              <div className="min-w-0">
                <span className="font-semibold text-sm text-white block truncate">Notifications</span>
                <p className="text-xs text-gold-soft/85">Prayer & Reminder Alerts</p>
              </div>
            </div>
            <div
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                state.settings.notificationsEnabled ? 'bg-gold' : 'bg-black/35'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  state.settings.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              ></div>
            </div>
          </button>
        </section>

        {/* About & Support Menu */}
        <section className="space-y-3 animate-fade-up stagger-5">
          <h2 className="text-sm font-bold text-ink dark:text-ivory px-0.5">{t('aboutAndSupport')}</h2>

          <div className="card-premium !p-0 overflow-hidden divide-y divide-gold/15">
            {[
              { view: 'about', icon: 'fa-mosque', label: t('aboutIbadathi') },
              { view: 'developer', icon: 'fa-user-tie', label: t('aboutDeveloper') },
              { view: 'contact', icon: 'fa-envelope', label: t('contactUs') },
              { view: 'feedback', icon: 'fa-comment-dots', label: t('sendFeedback') },
              { view: 'privacy', icon: 'fa-shield-halved', label: t('privacyPolicy') },
              { view: 'terms', icon: 'fa-scale-balanced', label: t('termsDisclaimer') },
            ].map(item => (
              <button
                key={item.view}
                type="button"
                onClick={() => setCurrentView(item.view)}
                className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center text-sm shrink-0">
                    <i className={`fas ${item.icon}`}></i>
                  </div>
                  <span className="font-semibold text-sm text-white truncate">{item.label}</span>
                </div>
                <i
                  className={`fas ${
                    state.profile.preferredLanguage === 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'
                  } text-xs text-gold-soft/80 shrink-0`}
                ></i>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default MyAccount;