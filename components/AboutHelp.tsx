import React, { useState, useEffect } from 'react';
import { Language } from '../types';

export type SupportSection = 'about' | 'developer' | 'contact' | 'feedback' | 'privacy' | 'terms' | 'guide';

interface AboutHelpProps {
  setCurrentView: (view: any) => void;
  t: (key: string) => string;
  initialSection?: SupportSection;
  language?: Language;
}

const GUIDE_ITEMS_PER_PAGE = 5;
const SUPPORT_EMAIL = 'strikersingh@gmail.com';
const SUPPORT_WHATSAPP = '919047188553';
const DEVELOPER_GITHUB = 'https://github.com/strikerstring-web';

const AboutHelp: React.FC<AboutHelpProps> = ({
  setCurrentView,
  t,
  initialSection = 'about',
  language = 'en'
}) => {
  const [section, setSection] = useState<SupportSection>(initialSection);
  const [guidePage, setGuidePage] = useState(0);

  const [fbName, setFbName] = useState('');
  const [fbEmail, setFbEmail] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbStatus, setFbStatus] = useState<'idle' | 'error' | 'unavailable'>('idle');

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const isRtl = language === 'ar';

  const sectionTabs: { id: SupportSection; label: string }[] = [
    { id: 'about', label: t('aboutIbadathi') },
    { id: 'developer', label: t('aboutDeveloper') },
    { id: 'contact', label: t('contactUs') },
    { id: 'feedback', label: t('sendFeedback') },
    { id: 'privacy', label: t('privacyPolicy') },
    { id: 'terms', label: t('termsDisclaimer') },
    { id: 'guide', label: t('worshipGuide') }
  ];

  const sectionTitle = sectionTabs.find(s => s.id === section)?.label || t('aboutIbadathi');

  const guideItems = [
    { icon: 'fa-kaaba', title: 'fard', desc: t('fardGuide') },
    { icon: 'fa-sun', title: 'sunnah', desc: t('sunnahGuide') },
    { icon: 'fa-calendar-check', title: 'qadah', desc: t('qadahGuide') },
    { icon: 'fa-moon', title: 'fasting', desc: t('fastingGuide') },
    { icon: 'fa-book-quran', title: 'quran', desc: t('quranGuide') },
    { icon: 'fa-leaf', title: 'womensSpace', desc: t('womensGuide') },
    { icon: 'fa-lock', title: 'persistenceGuide', desc: t('persistenceGuide') }
  ];

  const totalGuidePages = Math.ceil(guideItems.length / GUIDE_ITEMS_PER_PAGE);
  const visibleGuide = guideItems.slice(guidePage * GUIDE_ITEMS_PER_PAGE, (guidePage + 1) * GUIDE_ITEMS_PER_PAGE);

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbMessage.trim()) {
      setFbStatus('error');
      return;
    }
    setFbStatus('unavailable');
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent('Ibadathi Feedback');
    const lines = [
      fbName.trim() ? `Name: ${fbName.trim()}` : '',
      fbEmail.trim() ? `Email: ${fbEmail.trim()}` : '',
      '',
      fbMessage.trim()
    ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));
    const body = encodeURIComponent(lines.join('\n'));
    return `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const quickLinks: { id: SupportSection; icon: string; label: string }[] = [
    { id: 'developer', icon: 'fa-user-tie', label: t('aboutDeveloper') },
    { id: 'contact', icon: 'fa-envelope', label: t('contactUs') },
    { id: 'feedback', icon: 'fa-comment-dots', label: t('sendFeedback') },
    { id: 'privacy', icon: 'fa-shield-halved', label: t('privacyPolicy') },
    { id: 'terms', icon: 'fa-scale-balanced', label: t('termsDisclaimer') },
    { id: 'guide', icon: 'fa-book-open', label: t('worshipGuide') }
  ];

  return (
    <div className="h-full w-full flex flex-col bg-ivory dark:bg-[#14080D] overflow-hidden view-transition">
      {/* Deep Maroon Header */}
      <header className="bg-maroon-deep text-white px-4 sm:px-6 pt-10 pb-4 shrink-0 border-b border-gold/25">
        <div className="content-limit space-y-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCurrentView(null)}
              aria-label={t('back')}
              className="w-11 h-11 flex items-center justify-center bg-white/10 border border-gold/25 rounded-xl text-white hover:bg-white/15 active:scale-95 transition-all shrink-0"
            >
              <i className={`fas ${isRtl ? 'fa-chevron-right' : 'fa-chevron-left'} text-xs`}></i>
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-gold-soft/85 truncate">{t('aboutAndSupport')}</p>
              <h1 className="text-lg font-bold tracking-tight truncate">{sectionTitle}</h1>
            </div>
          </div>

          {/* Scrollable Section Switcher */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar bg-black/20 border border-white/10 p-1 rounded-xl">
            {sectionTabs.map(tab => {
              const isActive = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSection(tab.id)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                    isActive ? 'bg-gold text-maroon-deep font-bold shadow-sm' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="scroll-container px-4 sm:px-6 py-6 w-full">
        <div className="content-limit space-y-4">
          {/* 1. ABOUT IBADATHI */}
          {section === 'about' && (
            <div className="space-y-4 animate-fade-up">
              <div className="card-premium !p-6 text-center space-y-3 border-gold/35">
                <div className="w-16 h-16 bg-maroon-deep text-gold rounded-2xl flex items-center justify-center mx-auto border border-gold/40">
                  <i className="fas fa-mosque text-2xl"></i>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">{t('appFullTitle')}</h2>
                  <p className="text-xs text-gold-soft/85 mt-1">1446 AH</p>
                </div>
                <p className="text-xs sm:text-sm text-[#F2E6EA] leading-relaxed">
                  {t('aboutDesc1')}
                </p>
                <p className="text-xs sm:text-sm text-gold-soft/90 leading-relaxed">
                  {t('aboutDesc2')}
                </p>
              </div>

              <div className="card-premium !p-5 space-y-2.5 border-gold/30">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center shrink-0">
                    <i className="fas fa-bullseye text-sm"></i>
                  </div>
                  <h3 className="text-sm font-bold text-gold">{t('ourPurpose')}</h3>
                </div>
                <p className="text-xs sm:text-sm text-white leading-relaxed">
                  {t('ourPurposeDesc')}
                </p>
              </div>

              <div className="card-premium !p-0 overflow-hidden divide-y divide-gold/15">
                {quickLinks.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center shrink-0">
                        <i className={`fas ${item.icon} text-xs`}></i>
                      </div>
                      <span className="text-sm font-semibold text-white truncate">{item.label}</span>
                    </div>
                    <i className={`fas ${isRtl ? 'fa-chevron-left' : 'fa-chevron-right'} text-xs text-gold-soft/80 shrink-0`}></i>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. ABOUT THE DEVELOPER */}
          {section === 'developer' && (
            <div className="space-y-4 animate-fade-up">
              <div className="card-premium !p-6 flex flex-col items-center text-center space-y-3 border-gold/35">
                <div className="w-20 h-20 rounded-2xl bg-maroon-deep border-2 border-gold/50 text-gold flex items-center justify-center text-2xl font-bold tracking-tight">
                  <i className="fas fa-user"></i>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">{t('devName')}</h2>
                  <p className="text-xs font-semibold text-gold mt-1">{t('devRole')}</p>
                </div>
              </div>

              <div className="card-premium !p-5 space-y-3 border-gold/30">
                <p className="text-xs sm:text-sm text-white leading-relaxed">
                  {t('devIntro1')}
                </p>
                <p className="text-xs sm:text-sm text-gold-soft/90 leading-relaxed">
                  {t('devIntro2')}
                </p>
              </div>

              <div className="card-premium !p-5 space-y-3.5 border-gold/30">
                <h3 className="text-sm font-bold text-gold">{t('devDetails')}</h3>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-gold/15">
                    <span className="text-gold-soft/85 shrink-0">{t('labelName')}</span>
                    <span className="font-semibold text-white text-right">{t('devName')}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-gold/15">
                    <span className="text-gold-soft/85 shrink-0">{t('labelRole')}</span>
                    <span className="font-semibold text-white text-right">{t('devRole')}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-gold-soft/85 shrink-0">{t('labelGithub')}</span>
                    <a
                      href={DEVELOPER_GITHUB}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-gold hover:underline truncate text-right"
                      dir="ltr"
                    >
                      github.com/strikerstring-web
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. CONTACT US */}
          {section === 'contact' && (
            <div className="space-y-4 animate-fade-up">
              <p className="text-xs sm:text-sm text-ink-secondary dark:text-[#BFB3BA] px-0.5 leading-relaxed">
                {t('contactIntro')}
              </p>

              {/* Email Card */}
              <div className="card-premium !p-5 space-y-3.5 border-gold/30">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center shrink-0">
                    <i className="fas fa-envelope text-base"></i>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gold-soft/85">{t('labelEmail')}</p>
                    <p className="text-sm font-bold text-white truncate" dir="ltr">{SUPPORT_EMAIL}</p>
                  </div>
                </div>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="w-full min-h-[46px] rounded-xl bg-gold hover:bg-gold-soft text-maroon-deep font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                >
                  <i className="fas fa-paper-plane text-xs"></i>
                  <span>{t('openEmail')}</span>
                </a>
              </div>

              {/* WhatsApp Card */}
              <div className="card-premium !p-5 space-y-3.5 border-gold/30">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center shrink-0">
                    <i className="fab fa-whatsapp text-lg"></i>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gold-soft/85">{t('labelWhatsapp')}</p>
                    <p className="text-sm font-bold text-white truncate tabular-nums" dir="ltr">+91 9047188553</p>
                  </div>
                </div>
                <a
                  href={`https://wa.me/${SUPPORT_WHATSAPP}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[46px] rounded-xl bg-gold hover:bg-gold-soft text-maroon-deep font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                >
                  <i className="fab fa-whatsapp text-sm"></i>
                  <span>{t('openWhatsapp')}</span>
                </a>
              </div>

              {/* GitHub Card */}
              <div className="card-premium !p-5 space-y-3.5 border-gold/30">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center shrink-0">
                    <i className="fab fa-github text-lg"></i>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gold-soft/85">{t('labelGithub')}</p>
                    <p className="text-sm font-bold text-white truncate" dir="ltr">github.com/strikerstring-web</p>
                  </div>
                </div>
                <a
                  href={DEVELOPER_GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[46px] rounded-xl bg-maroon-deep hover:bg-maroon text-gold-soft border border-gold/35 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                >
                  <i className="fab fa-github text-sm text-gold"></i>
                  <span>{t('openGithub')}</span>
                </a>
              </div>
            </div>
          )}

          {/* 4. SEND FEEDBACK */}
          {section === 'feedback' && (
            <div className="space-y-4 animate-fade-up">
              <p className="text-xs sm:text-sm text-ink-secondary dark:text-[#BFB3BA] px-0.5 leading-relaxed">
                {t('feedbackIntro')}
              </p>

              <form onSubmit={handleFeedbackSubmit} className="card-premium !p-5 space-y-4 border-gold/30">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gold-soft block">{t('feedbackNameOptional')}</label>
                  <input
                    type="text"
                    value={fbName}
                    onChange={e => setFbName(e.target.value)}
                    placeholder={t('name')}
                    className="w-full min-h-[46px] px-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-medium text-ink dark:text-ivory outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gold-soft block">{t('feedbackEmailOptional')}</label>
                  <input
                    type="email"
                    value={fbEmail}
                    onChange={e => setFbEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[46px] px-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-medium text-ink dark:text-ivory outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gold-soft block">{t('feedbackMessage')}</label>
                  <textarea
                    rows={4}
                    value={fbMessage}
                    onChange={e => {
                      setFbMessage(e.target.value);
                      if (fbStatus === 'error') setFbStatus('idle');
                    }}
                    placeholder={t('feedbackPlaceholder')}
                    className="w-full p-3.5 bg-ivory dark:bg-[#14080D] border border-gold/30 focus:border-gold rounded-xl text-sm font-medium text-ink dark:text-ivory outline-none resize-none"
                  />
                </div>

                {fbStatus === 'error' && (
                  <div className="p-3 rounded-xl bg-maroon-deep border border-rose-300/40 text-rose-200 text-xs font-semibold flex items-center gap-2">
                    <i className="fas fa-circle-exclamation text-gold shrink-0"></i>
                    <span>{t('feedbackRequiredErr')}</span>
                  </div>
                )}

                {fbStatus === 'unavailable' && (
                  <div className="p-4 rounded-xl bg-maroon-deep border border-gold/45 space-y-3 animate-pop">
                    <div className="flex items-start gap-2.5">
                      <i className="fas fa-circle-info text-gold mt-0.5 shrink-0"></i>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-gold">{t('feedbackUnavailableTitle')}</p>
                        <p className="text-xs text-[#F2E6EA] leading-relaxed">{t('feedbackUnavailableDesc')}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <a
                        href={buildMailtoHref()}
                        className="min-h-[42px] px-3 rounded-xl bg-gold hover:bg-gold-soft text-maroon-deep font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <i className="fas fa-envelope"></i>
                        <span>{t('feedbackOpenMailClient')}</span>
                      </a>
                      <a
                        href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(fbMessage.trim())}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-gold/30 text-gold-soft font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <i className="fab fa-whatsapp text-gold"></i>
                        <span>{t('openWhatsapp')}</span>
                      </a>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-gold hover:bg-gold-soft text-maroon-deep font-bold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                >
                  <i className="fas fa-paper-plane text-xs"></i>
                  <span>{t('feedbackSendBtn')}</span>
                </button>
              </form>
            </div>
          )}

          {/* 5. PRIVACY POLICY */}
          {section === 'privacy' && (
            <div className="space-y-3.5 animate-fade-up">
              <p className="text-xs sm:text-sm text-ink-secondary dark:text-[#BFB3BA] px-0.5 leading-relaxed">
                {t('privacyIntro')}
              </p>

              {[
                { icon: 'fa-database', title: t('privacyStorageTitle'), body: t('privacyStorageBody') },
                { icon: 'fa-cloud', title: t('privacyApiTitle'), body: t('privacyApiBody') },
                { icon: 'fa-key', title: t('privacyPermTitle'), body: t('privacyPermBody') },
                { icon: 'fa-sliders', title: t('privacyControlTitle'), body: t('privacyControlBody') }
              ].map((block, idx) => (
                <div key={idx} className="card-premium !p-5 space-y-2 border-gold/30">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center shrink-0">
                      <i className={`fas ${block.icon} text-xs`}></i>
                    </div>
                    <h3 className="text-sm font-bold text-white">{block.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#F2E6EA] leading-relaxed">{block.body}</p>
                </div>
              ))}
            </div>
          )}

          {/* 6. TERMS & DISCLAIMER */}
          {section === 'terms' && (
            <div className="space-y-4 animate-fade-up">
              <div className="card-premium !p-5 space-y-3 border-gold/30">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center shrink-0">
                    <i className="fas fa-file-contract text-xs"></i>
                  </div>
                  <h2 className="text-sm font-bold text-white">{t('termsTitle')}</h2>
                </div>
                <p className="text-xs sm:text-sm text-[#F2E6EA] leading-relaxed">{t('termsBody1')}</p>
                <p className="text-xs sm:text-sm text-gold-soft/90 leading-relaxed">{t('termsBody2')}</p>
              </div>

              <div className="card-premium !p-5 space-y-3 border-gold/55 bg-maroon-deep">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 text-gold border border-gold/35 flex items-center justify-center shrink-0">
                    <i className="fas fa-scale-balanced text-xs"></i>
                  </div>
                  <h2 className="text-sm font-bold text-gold">{t('islamicDisclaimerTitle')}</h2>
                </div>
                <p className="text-xs sm:text-sm text-white leading-relaxed">{t('islamicDisclaimerBody')}</p>
              </div>
            </div>
          )}

          {/* 7. WORSHIP GUIDE */}
          {section === 'guide' && (
            <div className="space-y-4 animate-fade-up">
              <div className="space-y-2.5">
                {visibleGuide.map((item, idx) => (
                  <div key={idx} className="card-premium !p-4 flex gap-3.5 items-center">
                    <div className="w-10 h-10 rounded-xl bg-maroon-deep text-gold border border-gold/30 flex items-center justify-center shrink-0">
                      <i className={`fas ${item.icon} text-sm`}></i>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{t(item.title)}</h3>
                      <p className="text-xs text-gold-soft/85 mt-0.5 leading-snug">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {totalGuidePages > 1 && (
                <div className="flex justify-between items-center pt-2">
                  <button
                    type="button"
                    disabled={guidePage === 0}
                    onClick={() => setGuidePage(p => p - 1)}
                    aria-label="Previous page"
                    className="w-11 h-11 bg-maroon-burgundy border border-gold/30 rounded-xl text-gold-soft disabled:opacity-30 flex items-center justify-center"
                  >
                    <i className={`fas ${isRtl ? 'fa-chevron-right' : 'fa-chevron-left'} text-xs`}></i>
                  </button>
                  <span className="text-xs font-semibold text-ink-secondary dark:text-[#BFB3BA] tabular-nums">
                    {guidePage + 1} / {totalGuidePages}
                  </span>
                  <button
                    type="button"
                    disabled={guidePage === totalGuidePages - 1}
                    onClick={() => setGuidePage(p => p + 1)}
                    aria-label="Next page"
                    className="w-11 h-11 bg-maroon-burgundy border border-gold/30 rounded-xl text-gold-soft disabled:opacity-30 flex items-center justify-center"
                  >
                    <i className={`fas ${isRtl ? 'fa-chevron-left' : 'fa-chevron-right'} text-xs`}></i>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AboutHelp;
