import React, { useState } from 'react';
import { LocationInfo } from '../types';
import { POPULAR_CITIES, PRAYER_METHODS } from '../constants';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation?: LocationInfo;
  currentMethod: number;
  onSelectCoords: (lat: number, lng: number, cityName?: string) => Promise<void>;
  onSelectCity: (cityName: string, method?: number) => Promise<void>;
  onSelectMethod: (method: number) => void;
}

const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  currentLocation,
  currentMethod,
  onSelectCoords,
  onSelectCity,
  onSelectMethod
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [isLoadingGPS, setIsLoadingGPS] = useState(false);
  const [isLoadingCity, setIsLoadingCity] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleUseGPS = () => {
    setIsLoadingGPS(true);
    setStatusMessage(null);

    if (!('geolocation' in navigator)) {
      setIsLoadingGPS(false);
      setStatusMessage({ type: 'error', text: 'Geolocation is not supported by your browser.' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await onSelectCoords(pos.coords.latitude, pos.coords.longitude, 'My GPS Location');
          setIsLoadingGPS(false);
          setStatusMessage({ type: 'success', text: 'Location detected successfully! Azan timings updated.' });
          setTimeout(() => {
            onClose();
          }, 1200);
        } catch (e) {
          setIsLoadingGPS(false);
          setStatusMessage({ type: 'error', text: 'Failed to fetch timings for your GPS location.' });
        }
      },
      (err) => {
        setIsLoadingGPS(false);
        console.warn('Geolocation error:', err);
        setStatusMessage({
          type: 'error',
          text: 'GPS permission denied or timed out. Please search for your city below.'
        });
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchInput.trim();
    if (!query) return;

    setIsLoadingCity(true);
    setStatusMessage(null);
    try {
      await onSelectCity(query);
      setIsLoadingCity(false);
      setStatusMessage({ type: 'success', text: `Azan timings loaded for "${query}"!` });
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (e) {
      setIsLoadingCity(false);
      setStatusMessage({ type: 'error', text: `Could not find timings for "${query}". Please check spelling.` });
    }
  };

  const handlePopularCityClick = async (city: typeof POPULAR_CITIES[0]) => {
    setIsLoadingCity(true);
    setStatusMessage(null);
    try {
      if (city.method) {
        onSelectMethod(city.method);
      }
      await onSelectCity(`${city.name}, ${city.country}`, city.method);
      setIsLoadingCity(false);
      setStatusMessage({ type: 'success', text: `Azan timings updated for ${city.name}!` });
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (e) {
      setIsLoadingCity(false);
      setStatusMessage({ type: 'error', text: `Failed to load timings for ${city.name}.` });
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-maroon-burgundy text-white border border-gold/40 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 w-full max-w-md shadow-2xl space-y-5 animate-pop max-h-[90vh] overflow-y-auto no-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gold/20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-maroon-deep border border-gold/30 text-gold flex items-center justify-center text-base shrink-0">
              <i className="fas fa-location-dot"></i>
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white leading-tight truncate">
                Azan Timings Location
              </h3>
              <p className="text-xs text-gold-soft/85 truncate">
                Automatic GPS or City Selection
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location modal"
            className="w-10 h-10 rounded-xl bg-maroon-deep border border-gold/25 text-gold-soft hover:text-white flex items-center justify-center shrink-0"
          >
            <i className="fas fa-xmark text-sm"></i>
          </button>
        </div>

        {/* Current Active Location Banner */}
        <div className="p-3.5 rounded-2xl bg-maroon-deep text-white border border-gold/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-white/10 border border-gold/30 flex items-center justify-center text-gold shrink-0">
              <i className="fas fa-compass text-sm"></i>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-gold-soft/90">
                Current Location · {currentLocation?.source === 'gps' ? 'GPS' : 'City'}
              </p>
              <h4 className="text-sm font-bold text-white truncate">
                {currentLocation?.city || 'Detecting...'}
              </h4>
              {currentLocation?.timezone && (
                <p className="text-[11px] text-gold-soft/75 truncate">
                  {currentLocation.timezone}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 animate-pop ${
              statusMessage.type === 'success'
                ? 'bg-maroon-deep border border-gold/50 text-gold-soft'
                : 'bg-maroon-deep border border-rose-300/40 text-rose-200'
            }`}
          >
            <i className={`fas ${statusMessage.type === 'success' ? 'fa-check-circle text-gold' : 'fa-triangle-exclamation text-rose-300'}`}></i>
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* 1. AUTO DETECT GPS BUTTON */}
        <div>
          <button
            type="button"
            onClick={handleUseGPS}
            disabled={isLoadingGPS}
            className="w-full min-h-[48px] px-4 rounded-xl bg-gold hover:bg-gold-soft text-maroon-deep font-bold text-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 disabled:opacity-60"
          >
            {isLoadingGPS ? (
              <>
                <i className="fas fa-spinner fa-spin text-sm"></i>
                <span>Locating with GPS...</span>
              </>
            ) : (
              <>
                <i className="fas fa-crosshairs text-sm"></i>
                <span>Use My Exact GPS Location</span>
              </>
            )}
          </button>
        </div>

        {/* 2. SEARCH ANY CITY */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gold-soft block">
            Search City or Country
          </label>
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="e.g. Kozhikode, Dubai, London, Cairo..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full min-h-[46px] px-3.5 pl-9 bg-ivory dark:bg-[#14080D] border border-gold/30 rounded-xl font-medium text-sm text-ink dark:text-ivory outline-none focus:border-gold"
              />
              <i className="fas fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary text-xs"></i>
            </div>
            <button
              type="submit"
              disabled={isLoadingCity || !searchInput.trim()}
              className="px-4 min-h-[46px] bg-gold hover:bg-gold-soft text-maroon-deep rounded-xl font-bold text-sm active:scale-95 transition-all disabled:opacity-40"
            >
              {isLoadingCity ? <i className="fas fa-spinner fa-spin"></i> : 'Set'}
            </button>
          </form>
        </div>

        {/* 3. POPULAR CITIES */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-gold-soft block">
            Popular Cities
          </label>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto no-scrollbar">
            {POPULAR_CITIES.map((c) => {
              const isSelected = currentLocation?.city?.toLowerCase().includes(c.name.toLowerCase());
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => handlePopularCityClick(c)}
                  className={`p-2.5 min-h-[52px] rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'border-gold bg-maroon text-white ring-1 ring-gold/50'
                      : 'border-gold/20 bg-maroon-deep/70 text-white hover:border-gold/60'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                      isSelected
                        ? 'bg-gold text-maroon-deep'
                        : 'bg-white/10 text-gold-soft'
                    }`}
                  >
                    <i className={`fas ${c.icon}`}></i>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{c.name}</p>
                    <p className="text-[11px] text-gold-soft/80 truncate">{c.country}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. CALCULATION METHOD */}
        <div className="pt-3 border-t border-gold/20 space-y-1.5">
          <label className="text-xs font-medium text-gold-soft block">
            Calculation Method
          </label>
          <div className="relative">
            <select
              value={currentMethod}
              onChange={(e) => onSelectMethod(parseInt(e.target.value, 10))}
              className="w-full min-h-[46px] px-3.5 pr-9 bg-ivory dark:bg-[#14080D] border border-gold/30 rounded-xl text-sm font-semibold text-ink dark:text-ivory appearance-none outline-none focus:border-gold"
            >
              {PRAYER_METHODS.map(m => (
                <option key={m.id} value={m.id} className="bg-white dark:bg-[#1F0E16]">
                  {m.name}
                </option>
              ))}
            </select>
            <i className="fas fa-chevron-down absolute right-3.5 top-1/2 -translate-y-1/2 text-maroon dark:text-gold pointer-events-none text-xs"></i>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
