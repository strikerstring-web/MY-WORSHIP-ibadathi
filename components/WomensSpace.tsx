import React, { useState } from 'react';
import { UserData, PrayerTimings } from '../types';

interface WomensSpaceProps {
  state: UserData & { todayTimings: PrayerTimings | null };
  toggleHayd: (active: boolean) => void;
  addHealthPeriod: (start: string, end: string | null) => void;
  removeHealthPeriod: (id: string) => void;
  setCurrentView: (view: any) => void;
  t: (key: string) => string;
}

const WomensSpace: React.FC<WomensSpaceProps> = ({ state, toggleHayd, addHealthPeriod, removeHealthPeriod, setCurrentView, t }) => {
  const [newStart, setNewStart] = useState(new Date().toISOString().split('T')[0]);
  const [newEnd, setNewEnd] = useState<string>('');
  const [showAdd, setShowAdd] = useState(false);

  const handleAdd = () => {
    if (!newStart) return;
    addHealthPeriod(newStart, newEnd || null);
    setShowAdd(false);
    setNewEnd('');
  };

  const recentPeriods = state.healthPeriods.slice(-5).reverse();

  return (
    <div className="flex flex-col h-full bg-ivory dark:bg-[#14080D] view-transition overflow-hidden">
      {/* Deep Maroon Header */}
      <header className="bg-maroon-deep text-white px-4 sm:px-6 pt-10 pb-5 shrink-0 border-b border-gold/25">
        <div className="content-limit flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              aria-label={t('back')}
              className="w-11 h-11 rounded-xl bg-white/10 border border-gold/25 flex items-center justify-center text-white hover:bg-white/15 active:scale-95 transition-all shrink-0"
            >
              <i className="fas fa-chevron-left text-xs"></i>
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight truncate">{t('womensSpace')}</h1>
              <p className="text-xs text-gold-soft/85 truncate">{t('haydMode')}</p>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-gold/25 flex items-center justify-center text-gold shrink-0">
            <i className="fas fa-leaf text-sm"></i>
          </div>
        </div>
      </header>

      <div className="scroll-container px-4 sm:px-6 pt-5 pb-24 w-full">
        <div className="content-limit space-y-5">
          {/* Status Toggle Card (Maroon) */}
          <div
            className={`card-premium !p-6 text-center transition-colors animate-fade-up ${
              state.isHaydNifas
                ? '!bg-maroon border-gold/60'
                : 'border-gold/30'
            }`}
          >
            <div
              className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-3 text-xl border transition-colors ${
                state.isHaydNifas
                  ? 'bg-gold text-maroon-deep border-gold'
                  : 'bg-maroon-deep text-gold border-gold/30'
              }`}
            >
              <i className="fas fa-droplet"></i>
            </div>
            <h2 className="text-base font-bold text-white mb-1">{t('haydMode')}</h2>
            <p className="text-xs text-gold-soft/85 mb-4">
              {state.isHaydNifas ? t('excused') : 'Currently not in an excused period'}
            </p>
            <button
              type="button"
              onClick={() => toggleHayd(!state.isHaydNifas)}
              className={`w-full min-h-[48px] rounded-xl font-bold text-sm transition-all active:scale-[0.99] ${
                state.isHaydNifas
                  ? 'bg-gold hover:bg-gold-soft text-maroon-deep'
                  : 'bg-maroon-deep hover:bg-maroon text-white border border-gold/40'
              }`}
            >
              {state.isHaydNifas ? t('inactive') : t('active')}
            </button>
          </div>

          {/* Records Header & List */}
          <section className="space-y-3 animate-fade-up stagger-1">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-2">
                <i className="fas fa-history text-gold text-xs"></i>
                <h3 className="text-sm font-bold text-ink dark:text-ivory">Recent Records</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdd(!showAdd)}
                aria-label={showAdd ? 'Close form' : 'Add period entry'}
                className="min-h-[40px] px-3.5 rounded-xl bg-maroon text-white border border-gold/30 hover:bg-maroon-burgundy text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <i className={`fas ${showAdd ? 'fa-times' : 'fa-plus'} text-xs text-gold-soft`}></i>
                <span>{showAdd ? 'Cancel' : 'Add'}</span>
              </button>
            </div>

            {showAdd ? (
              <div className="card-premium !p-5 space-y-4 animate-fade-up">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gold-soft block">Start Date</label>
                    <input
                      type="date"
                      value={newStart}
                      onChange={e => setNewStart(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-semibold text-ink dark:text-ivory outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gold-soft block">End Date (Optional)</label>
                    <input
                      type="date"
                      value={newEnd}
                      onChange={e => setNewEnd(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-semibold text-ink dark:text-ivory outline-none"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="w-full min-h-[48px] bg-gold hover:bg-gold-soft text-maroon-deep rounded-xl font-bold text-sm transition-colors active:scale-[0.99]"
                >
                  Save Entry
                </button>
              </div>
            ) : recentPeriods.length > 0 ? (
              <div className="space-y-2.5">
                {recentPeriods.map(p => (
                  <div
                    key={p.id}
                    className="card-premium !p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-sm shrink-0">
                        <i className="fas fa-droplet"></i>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate tabular-nums">
                          {p.start.split('T')[0]}{p.end ? ` — ${p.end.split('T')[0]}` : ''}
                        </p>
                        <p className="text-xs text-gold-soft/85">Excused Period</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeHealthPeriod(p.id)}
                      aria-label="Delete period entry"
                      className="w-10 h-10 rounded-xl bg-maroon-deep border border-gold/25 text-gold-soft hover:text-rose-200 flex items-center justify-center transition-colors shrink-0"
                    >
                      <i className="fas fa-trash text-xs"></i>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card-premium !p-8 border-dashed border-gold/40 text-center space-y-2">
                <i className="fas fa-scroll text-xl text-gold"></i>
                <p className="text-xs text-gold-soft/85">No period history recorded</p>
              </div>
            )}
          </section>

          {/* Guidance Card (Maroon) */}
          <div className="card-premium !p-5 space-y-3 border-gold/35 animate-fade-up stagger-2">
            <h3 className="font-bold text-gold text-sm flex items-center gap-2">
              <i className="fas fa-circle-info"></i>
              <span>Divine Ease</span>
            </h3>
            <ul className="space-y-2.5 text-xs text-[#F2E6EA] leading-relaxed">
              <li className="flex items-start gap-2.5">
                <i className="fas fa-check-circle text-gold shrink-0 mt-0.5"></i>
                <span>
                  Daily prayers during periods are <strong className="text-white">exempted</strong> and do not need to be made up.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <i className="fas fa-exclamation-circle text-gold-soft shrink-0 mt-0.5"></i>
                <span>Ramadan fasts missed must be made up (Qada) later in the year.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WomensSpace;