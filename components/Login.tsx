import React, { useState, useMemo, useEffect } from 'react';
import { UserProfile, UserData, Language } from '../types';

interface LoginProps {
  onLogin: (profile: UserProfile, isNew: boolean) => void;
  t: (key: string) => string;
  initialLanguage: Language;
  users: Record<string, UserData>;
  initialMode?: 'login' | 'register';
  onBack?: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, t, initialLanguage, users, initialMode = 'login', onBack }) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    age: '',
    sex: 'male' as 'male' | 'female',
    place: '',
    password: '',
    preferredLanguage: initialLanguage
  });

  const [error, setError] = useState<string | null>(null);
  const [availability, setAvailability] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const usernameNormalized = useMemo(() => formData.username.trim().toLowerCase(), [formData.username]);

  // Real-time Availability Check
  useEffect(() => {
    if (mode === 'register' && usernameNormalized.length >= 3) {
      setAvailability('checking');
      const timeoutId = setTimeout(() => {
        if (users[usernameNormalized]) {
          setAvailability('taken');
          setSuggestions([
            `${usernameNormalized}${Math.floor(Math.random() * 99 + 1)}`,
            `${usernameNormalized}_${new Date().getFullYear().toString().slice(-2)}`
          ]);
        } else {
          setAvailability('available');
          setSuggestions([]);
        }
      }, 400);
      return () => clearTimeout(timeoutId);
    } else {
      setAvailability('idle');
      setSuggestions([]);
    }
  }, [usernameNormalized, mode, users]);

  const validate = () => {
    if (!usernameNormalized) return "Username required.";
    if (usernameNormalized.length < 3) return "Username must be at least 3 characters.";
    if (!formData.password) return "Password required.";

    if (mode === 'register') {
      if (availability === 'taken') return "Please choose a different username.";
      if (!formData.name.trim()) return "Full name required.";
      if (!formData.age || isNaN(parseInt(formData.age))) return "Valid age required.";
      if (!formData.place.trim()) return "Place required.";
      if (users[usernameNormalized]) return "This username is already taken.";
    }
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsAuthenticating(true);
    setTimeout(() => {
      if (mode === 'login') {
        const user = users[usernameNormalized];
        if (!user || user.profile.password !== formData.password) {
          setError(!user ? "User not found." : "Incorrect password.");
          setIsAuthenticating(false);
          return;
        }
        onLogin(user.profile, false);
      } else {
        const newProfile: UserProfile = {
          username: usernameNormalized,
          name: formData.name.trim(),
          age: parseInt(formData.age),
          sex: formData.sex,
          place: formData.place.trim(),
          preferredLanguage: formData.preferredLanguage,
          password: formData.password
        };
        onLogin(newProfile, true);
      }
      setIsAuthenticating(false);
    }, 800);
  };

  const applySuggestion = (s: string) => {
    setFormData(prev => ({ ...prev, username: s }));
  };

  const inputClasses =
    "w-full min-h-[48px] px-4 py-3 bg-ivory border border-gold/30 rounded-xl focus:border-gold focus:ring-2 focus:ring-gold/25 outline-none transition-all font-medium text-ink text-sm placeholder:text-ink-secondary/60";
  const labelClasses = "block text-xs font-semibold text-gold-soft mb-1.5";

  return (
    <div className="flex flex-col h-full bg-ivory text-ink w-full overflow-hidden animate-fade-up">
      <header className="px-5 pt-8 pb-3 flex items-center justify-between shrink-0 max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={onBack}
          aria-label={t('back')}
          className="w-11 h-11 bg-maroon-burgundy rounded-xl flex items-center justify-center border border-gold/35 text-gold-soft hover:bg-maroon active:scale-95 transition-all"
        >
          <i className={`fas ${initialLanguage === 'ar' ? 'fa-chevron-right' : 'fa-chevron-left'} text-sm`}></i>
        </button>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold font-title-ar text-maroon-deep">عبادتي</span>
        </div>
        <div className="w-11" />
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col items-center no-scrollbar">
        <div className="w-full max-w-md bg-maroon-burgundy text-white rounded-3xl p-6 sm:p-7 border border-gold/35 shadow-lg">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-gold-soft/85 text-xs mt-1">
              {mode === 'login' ? 'Continue your journey of worship.' : 'Join Ibadathi to track your daily worship.'}
            </p>
          </div>

          <div className="grid grid-cols-2 bg-maroon-deep/75 p-1 rounded-xl mb-6 border border-gold/25">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(null); }}
              className={`min-h-[42px] rounded-lg text-xs font-semibold transition-all ${
                mode === 'login' ? 'bg-gold text-maroon-deep shadow-sm font-bold' : 'text-gold-soft/85 hover:text-white'
              }`}
            >
              {t('login')}
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(null); }}
              className={`min-h-[42px] rounded-lg text-xs font-semibold transition-all ${
                mode === 'register' ? 'bg-gold text-maroon-deep shadow-sm font-bold' : 'text-gold-soft/85 hover:text-white'
              }`}
            >
              {t('register')}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-maroon-deep text-rose-200 px-4 py-3 rounded-xl text-xs font-medium border border-rose-300/35 flex items-center gap-2 animate-pop">
                <i className="fas fa-circle-exclamation shrink-0 text-gold"></i>
                <span>{error}</span>
              </div>
            )}

            <div>
              <div className="flex justify-between items-center gap-2 mb-1.5">
                <label className="text-xs font-semibold text-gold-soft">{t('username')}</label>
                {mode === 'register' && availability !== 'idle' && usernameNormalized.length >= 3 && (
                  <span
                    className={`text-[11px] font-semibold ${
                      availability === 'checking'
                        ? 'text-gold-soft/80'
                        : availability === 'available'
                        ? 'text-emerald-300'
                        : 'text-rose-200'
                    }`}
                  >
                    {availability === 'checking' && <i className="fas fa-spinner fa-spin mr-1"></i>}
                    {availability === 'available' && <><i className="fas fa-check-circle mr-1"></i> {t('usernameAvailable')}</>}
                    {availability === 'taken' && <><i className="fas fa-times-circle mr-1"></i> {t('usernameTaken')}</>}
                  </span>
                )}
              </div>
              <input
                type="text"
                placeholder="e.g. believer_1"
                className={inputClasses}
                value={formData.username}
                onChange={e => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                required
              />
              {mode === 'register' && availability === 'taken' && suggestions.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2 animate-fade-in">
                  <span className="text-xs text-gold-soft/85">{t('suggestions')}</span>
                  {suggestions.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => applySuggestion(s)}
                      className="px-2.5 py-1 bg-maroon-deep text-gold-soft text-xs font-semibold rounded-lg border border-gold/30 hover:bg-gold hover:text-maroon-deep transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className={labelClasses}>{t('name')}</label>
                  <input
                    type="text"
                    placeholder="Your Name"
                    className={inputClasses}
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClasses}>{t('age')}</label>
                    <input
                      type="number"
                      placeholder="24"
                      className={inputClasses}
                      value={formData.age}
                      onChange={e => setFormData({ ...formData, age: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClasses}>{t('sex')}</label>
                    <div className="grid grid-cols-2 bg-maroon-deep/75 p-1 rounded-xl border border-gold/25 h-[48px]">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, sex: 'male' })}
                        className={`rounded-lg text-xs font-semibold transition-all ${
                          formData.sex === 'male' ? 'bg-gold text-maroon-deep font-bold shadow-sm' : 'text-gold-soft/85'
                        }`}
                      >
                        {t('male')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, sex: 'female' })}
                        className={`rounded-lg text-xs font-semibold transition-all ${
                          formData.sex === 'female' ? 'bg-gold text-maroon-deep font-bold shadow-sm' : 'text-gold-soft/85'
                        }`}
                      >
                        {t('female')}
                      </button>
                    </div>
                  </div>
                </div>
                <div>
                  <label className={labelClasses}>{t('place')}</label>
                  <input
                    type="text"
                    placeholder="e.g. Kozhikode"
                    className={inputClasses}
                    value={formData.place}
                    onChange={e => setFormData({ ...formData, place: e.target.value })}
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className={labelClasses}>{t('password')}</label>
              <input
                type="password"
                placeholder="••••••••"
                className={inputClasses}
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>

            <button
              type="submit"
              disabled={isAuthenticating || (mode === 'register' && availability === 'checking')}
              className={`w-full min-h-[50px] bg-gold hover:bg-gold-soft text-maroon-deep font-bold rounded-xl transition-all active:scale-[0.98] text-sm flex items-center justify-center gap-2.5 mt-4 shadow-sm ${
                (isAuthenticating || (mode === 'register' && availability === 'checking')) ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isAuthenticating ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <>
                  <span>{mode === 'login' ? t('login') : t('register')}</span>
                  <i className={`fas ${initialLanguage === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right'} text-xs`}></i>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;