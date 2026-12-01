import React, { useState, useEffect, useCallback } from 'react';

interface QiblaFinderProps {
  setCurrentView: (view: any) => void;
  t: (key: string) => string;
}

const KAABA_COORDS = { lat: 21.422487, lng: 39.826206 };

const QiblaFinder: React.FC<QiblaFinderProps> = ({ setCurrentView, t }) => {
  const [qiblaAngle, setQiblaAngle] = useState<number | null>(null);
  const [compassHeading, setCompassHeading] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(true);

  const calculateQibla = useCallback((lat: number, lng: number) => {
    const phiK = (KAABA_COORDS.lat * Math.PI) / 180;
    const phi = (lat * Math.PI) / 180;
    const deltaL = ((KAABA_COORDS.lng - lng) * Math.PI) / 180;
    const angle = Math.atan2(Math.sin(deltaL), Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(deltaL));
    let qiblaDegree = (angle * 180) / Math.PI;
    if (qiblaDegree < 0) qiblaDegree += 360;
    setQiblaAngle(qiblaDegree);
  }, []);

  const requestLocation = useCallback(() => {
    setIsLocating(true);
    setError(null);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          calculateQibla(position.coords.latitude, position.coords.longitude);
          setIsLocating(false);
          setError(null);
        },
        (err) => {
          setIsLocating(false);
          setError("Unable to find your location automatically. Please enable location services in your device settings.");
          console.error(err);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setIsLocating(false);
      setError("Your browser does not support automatic location detection.");
    }
  }, [calculateQibla]);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      let heading = 0;
      if ((event as any).webkitCompassHeading !== undefined) {
        heading = (event as any).webkitCompassHeading;
      } else if (event.alpha !== null) {
        heading = 360 - event.alpha;
      }
      setCompassHeading(heading);
    };

    const requestPermission = async () => {
      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        try {
          const state = await (DeviceOrientationEvent as any).requestPermission();
          if (state === 'granted') window.addEventListener('deviceorientation', handleOrientation);
        } catch (e) {
          console.error("Compass permission error", e);
        }
      } else {
        window.addEventListener('deviceorientation', handleOrientation);
      }
    };

    requestPermission();
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  const relativeQibla = qiblaAngle !== null ? (qiblaAngle - compassHeading + 360) % 360 : 0;
  const isAligned = Math.abs(relativeQibla) < 5 || Math.abs(relativeQibla - 360) < 5;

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
              <h1 className="text-lg font-bold tracking-tight truncate">{t('qibla')}</h1>
              <p className="text-xs text-gold-soft/85 truncate">Kaaba Direction Finder</p>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-gold/25 flex items-center justify-center text-gold shrink-0">
            <i className="fas fa-compass text-sm"></i>
          </div>
        </div>
      </header>

      <div className="scroll-container px-4 sm:px-6 py-6 flex flex-col items-center justify-center gap-6">
        <div className="content-limit flex flex-col items-center gap-6">
          {/* Heading Readout */}
          <div className="flex items-center gap-6 text-center">
            <div>
              <p className="text-xs text-ink-secondary dark:text-[#BFB3BA]">Current Heading</p>
              <p className="text-2xl font-bold text-ink dark:text-ivory tabular-nums mt-0.5">{Math.round(compassHeading)}°</p>
            </div>
            {qiblaAngle !== null && (
              <>
                <div className="h-8 w-px bg-ink/10 dark:bg-gold/20"></div>
                <div>
                  <p className="text-xs text-ink-secondary dark:text-[#BFB3BA]">Qibla Bearing</p>
                  <p className="text-2xl font-bold text-maroon dark:text-gold tabular-nums mt-0.5">{Math.round(qiblaAngle)}°</p>
                </div>
              </>
            )}
          </div>

          {/* Compass Visual */}
          <div className={`relative flex flex-col items-center transition-all duration-500 ${isLocating ? 'opacity-25 grayscale' : 'opacity-100'}`}>
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
              {/* Outer Ring */}
              <div
                className={`absolute inset-0 rounded-full border-[10px] bg-maroon-burgundy transition-transform duration-200 ${
                  isAligned
                    ? 'border-gold shadow-[0_0_24px_rgba(212,175,55,0.3)]'
                    : 'border-maroon-deep'
                }`}
                style={{ transform: `rotate(${-compassHeading}deg)` }}
              >
                <span className="absolute top-2.5 left-1/2 -translate-x-1/2 text-xs font-bold text-gold">N</span>
                <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-xs font-bold text-gold-soft/80">S</span>
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gold-soft/80">E</span>
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gold-soft/80">W</span>

                {[...Array(36)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-px flex flex-col justify-between py-1"
                    style={{ transform: `rotate(${i * 10}deg)` }}
                  >
                    <div className={`w-px ${i % 9 === 0 ? 'h-3 bg-gold' : 'h-1.5 bg-gold-soft/35'}`}></div>
                    <div className={`w-px ${i % 9 === 0 ? 'h-3 bg-gold' : 'h-1.5 bg-gold-soft/35'}`}></div>
                  </div>
                ))}
              </div>

              {/* Qibla Needle */}
              {qiblaAngle !== null && (
                <div
                  className="absolute inset-0 flex items-center justify-center transition-all duration-300"
                  style={{ transform: `rotate(${relativeQibla}deg)` }}
                >
                  <div className="flex flex-col items-center relative">
                    <div className={`flex flex-col items-center transition-transform duration-300 ${isAligned ? 'scale-110' : 'scale-100'}`}>
                      <i className={`fas fa-kaaba text-2xl mb-1 ${isAligned ? 'text-gold' : 'text-gold-soft'}`}></i>
                      <div
                        className={`w-1 h-24 rounded-full ${
                          isAligned
                            ? 'bg-gradient-to-t from-transparent to-gold'
                            : 'bg-gradient-to-t from-transparent to-gold-soft'
                        }`}
                      ></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Center Cap */}
              <div
                className={`w-12 h-12 rounded-full border-2 flex items-center justify-center z-10 transition-colors ${
                  isAligned
                    ? 'bg-gold border-white text-maroon-deep'
                    : 'bg-maroon-deep border-gold/50 text-gold'
                }`}
              >
                <i className="fas fa-star-and-crescent text-sm"></i>
              </div>
            </div>
          </div>

          {/* Status Card (Maroon) */}
          <div className="w-full max-w-sm">
            {isLocating ? (
              <div className="card-premium !p-6 flex flex-col items-center justify-center gap-3 text-center">
                <div className="relative">
                  <div className="w-11 h-11 border-[3px] border-gold/25 border-t-gold rounded-full animate-spin"></div>
                  <i className="fas fa-location-dot absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gold text-xs"></i>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Acquiring Location</h4>
                  <p className="text-xs text-gold-soft/85 mt-1">
                    Finding your coordinates for Qibla calculation...
                  </p>
                </div>
              </div>
            ) : error ? (
              <div className="card-premium !p-6 flex flex-col items-center justify-center gap-3 text-center border-gold/35">
                <div className="w-12 h-12 bg-maroon-deep text-gold border border-gold/30 rounded-xl flex items-center justify-center text-lg">
                  <i className="fas fa-location-crosshairs"></i>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Location Unavailable</h4>
                  <p className="text-xs text-gold-soft/85 mt-1 mb-4 leading-relaxed">{error}</p>
                  <button
                    type="button"
                    onClick={requestLocation}
                    className="min-h-[44px] px-6 bg-gold hover:bg-gold-soft text-maroon-deep rounded-xl text-xs font-bold transition-colors active:scale-95"
                  >
                    Retry Detection
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`card-premium !p-5 text-center transition-colors ${
                  isAligned ? '!bg-maroon-deep border-gold/60' : ''
                }`}
              >
                <p className="text-xs font-semibold mb-1.5 text-gold">
                  {isAligned ? 'Aligned with Qibla' : 'Live GPS Active · Kaaba Coordinates Locked'}
                </p>
                <p className="text-xs leading-relaxed text-[#F2E6EA]">
                  {isAligned
                    ? 'Masha Allah! You are facing the Qibla direction.'
                    : 'Hold your device flat and rotate until the Kaaba needle points straight up.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QiblaFinder;
