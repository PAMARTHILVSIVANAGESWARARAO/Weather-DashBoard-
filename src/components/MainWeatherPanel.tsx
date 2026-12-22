import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Cloud, CloudRain, Heart } from 'lucide-react';
import type { LocationTag, NormalizedDay, WeatherBundle } from '../types/weather';
import { formatTemp, pickBannerImage } from '../utils/weatherLogic';
import { WeatherIllustration } from './WeatherIcons';

interface MainWeatherPanelProps {
  bundle: WeatherBundle | null;
  selectedDay: NormalizedDay | null;
  selectedDayIndex: number;
  tempUnit: 'C' | 'F';
  isLoading: boolean;
  isFavorite: boolean;
  activeTag?: LocationTag;
  onToggleFavorite: () => void;
}

export function MainWeatherPanel({
  bundle,
  selectedDay,
  selectedDayIndex,
  tempUnit,
  isLoading,
  isFavorite,
  activeTag,
  onToggleFavorite,
}: MainWeatherPanelProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const activeTempC =
    selectedDayIndex === 0 && bundle ? bundle.current.tempC : selectedDay?.avgTempC ?? 0;
  const activeCategory =
    selectedDayIndex === 0 && bundle
      ? bundle.current.category
      : selectedDay?.category ?? 'partly-cloudy';
  const activeDesc =
    selectedDayIndex === 0 && bundle
      ? bundle.current.weatherDesc
      : selectedDay?.weatherDesc ?? '—';
  const activeRain =
    selectedDayIndex === 0 && bundle
      ? bundle.current.chanceOfRain
      : selectedDay?.chanceOfRain ?? 0;

  const bannerSrc = pickBannerImage(activeCategory, selectedDayIndex > 0);
  useEffect(() => {
    setImgFailed(false);
  }, [bannerSrc]);

  const now = new Date();
  const dayName =
    selectedDayIndex === 0
      ? now.toLocaleDateString('en-US', { weekday: 'long' })
      : selectedDay?.dayFull || '';
  const timeOrDate =
    selectedDayIndex === 0
      ? now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
      : selectedDay?.dateLabel || '';

  const locationLine = bundle
    ? [bundle.locationName, bundle.region, bundle.country].filter(Boolean).slice(0, 2).join(', ')
    : 'Loading location...';

  return (
    <section
      aria-label="Current weather summary"
      className="w-full lg:w-[292px] xl:w-[318px] shrink-0 bg-white dark:bg-[#141821] p-6 xl:p-7 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-[#202634]"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
            {selectedDayIndex === 0 ? 'Current Weather' : `${selectedDay?.dayShort} Forecast`}
          </span>
          {bundle && (
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? 'Remove from saved places' : 'Save this place'}
              title={isFavorite ? `Saved (${activeTag || 'Place'})` : 'Save place'}
              className="h-8 w-8 rounded-full bg-slate-50 dark:bg-[#1C212C] hover:bg-slate-100 dark:hover:bg-[#262D3B] flex items-center justify-center text-slate-500 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <Heart
                className={`h-4 w-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`}
              />
            </button>
          )}
        </div>

        {/* Large Animated Weather Illustration */}
        <div className="my-5 flex items-center justify-center lg:justify-start">
          {isLoading && !bundle ? (
            <div className="h-36 w-36 rounded-full bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ) : (
            <motion.div
              key={`${activeCategory}-${selectedDayIndex}`}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <WeatherIllustration category={activeCategory} size={156} animate />
            </motion.div>
          )}
        </div>

        {/* Huge Temperature Readout */}
        {isLoading && !bundle ? (
          <div className="space-y-3">
            <div className="h-16 w-36 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            <div className="h-5 w-44 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
          </div>
        ) : (
          <motion.div
            key={`${bundle?.locationName}-${selectedDayIndex}-${tempUnit}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24 }}
          >
            <div className="flex items-start gap-1">
              <span className="font-display text-[72px] xl:text-[78px] font-normal leading-none tracking-tight text-[#14161A] dark:text-[#F5F7FA] tabular-nums">
                {formatTemp(activeTempC, tempUnit).replace('°', '')}
              </span>
              <span className="font-display text-3xl font-normal text-[#14161A] dark:text-[#F5F7FA] mt-2">
                °{tempUnit}
              </span>
            </div>

            <p className="mt-3 text-[17px] text-[#14161A] dark:text-[#E5E9F0] font-normal">
              {dayName},{' '}
              <span className="text-slate-400 dark:text-slate-500 tabular-nums">
                {timeOrDate}
              </span>
            </p>

            {bundle && selectedDay && (
              <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                {selectedDayIndex === 0
                  ? `Feels like ${formatTemp(bundle.current.feelsLikeC, tempUnit, true)} · `
                  : ''}
                High {formatTemp(selectedDay.maxTempC, tempUnit)} · Low{' '}
                {formatTemp(selectedDay.minTempC, tempUnit)}
              </p>
            )}
          </motion.div>
        )}

        {/* Hairline Divider & Conditions */}
        <div className="my-6 border-t border-slate-100 dark:border-[#202634]" />

        <div className="space-y-3 text-sm text-[#14161A] dark:text-[#DDE2EC]">
          <div className="flex items-center gap-3">
            <Cloud className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
            <span className="font-medium capitalize">{activeDesc}</span>
          </div>
          <div className="flex items-center gap-3">
            <CloudRain className="h-4 w-4 text-[#3B5BDB] dark:text-[#6082F7] shrink-0" />
            <span className="tabular-nums">Rain – {activeRain}%</span>
          </div>
        </div>
      </div>

      {/* Weather-Matched Location Photo Banner */}
      <div className="mt-8">
        <div className="relative h-28 w-full rounded-2xl overflow-hidden bg-gradient-to-br from-slate-700 to-slate-900 group">
          {!imgFailed && (
            <img
              src={bannerSrc}
              alt={`${bundle?.locationName || 'Current location'} weather scene`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/25" />
          <div className="absolute inset-0 p-4 flex flex-col justify-end text-white">
            {activeTag && (
              <p className="text-[11px] font-medium text-amber-200/95 leading-tight mb-0.5">
                {activeTag}
              </p>
            )}
            <p className="text-sm font-semibold leading-snug truncate drop-shadow-sm">
              {locationLine}
            </p>
            {bundle && (
              <p className="text-[11px] font-mono text-white/75 tabular-nums truncate mt-0.5">
                wttr.in/{bundle.query.toLowerCase()}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
