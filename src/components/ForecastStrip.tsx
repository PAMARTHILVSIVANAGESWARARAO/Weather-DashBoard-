import { motion } from 'framer-motion';
import type { NormalizedDay } from '../types/weather';
import { formatTemp } from '../utils/weatherLogic';
import { WeatherIllustration } from './WeatherIcons';

interface ForecastStripProps {
  days: NormalizedDay[];
  selectedIndex: number;
  tempUnit: 'C' | 'F';
  onSelectDay: (idx: number) => void;
}

export function ForecastStrip({
  days,
  selectedIndex,
  tempUnit,
  onSelectDay,
}: ForecastStripProps) {
  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
        {days.map((day, idx) => {
          const isActive = idx === selectedIndex;
          return (
            <motion.button
              key={day.date}
              type="button"
              onClick={() => onSelectDay(idx)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={`group flex flex-col items-center justify-between rounded-2xl px-2.5 py-3.5 text-center transition-all cursor-pointer border ${
                isActive
                  ? 'bg-white dark:bg-[#232938] border-[#3B5BDB]/40 dark:border-[#6082F7]/50 shadow-[0_8px_24px_-12px_rgba(59,91,219,0.28)]'
                  : 'bg-white dark:bg-[#1C212C] border-transparent dark:border-[#262D3B] hover:border-slate-200 dark:hover:border-slate-600 shadow-[0_2px_10px_-6px_rgba(15,23,42,0.08)]'
              }`}
              aria-pressed={isActive}
              aria-label={`${day.dayFull} ${day.dateLabel}, high ${formatTemp(day.maxTempC, tempUnit, true)}, low ${formatTemp(day.minTempC, tempUnit, true)}`}
            >
              <span
                className={`text-xs font-medium tracking-tight ${
                  isActive
                    ? 'text-[#3B5BDB] dark:text-[#7E9BFF]'
                    : 'text-[#14161A] dark:text-[#E5E9F0]'
                }`}
              >
                {idx === 0 ? 'Today' : day.dayShort}
              </span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 tabular-nums">
                {day.dateLabel}
              </span>

              <div className="my-2 flex items-center justify-center h-11">
                <WeatherIllustration category={day.category} size={42} animate={isActive} />
              </div>

              <div className="flex items-center gap-1.5 text-[13px] tabular-nums">
                <span className="font-semibold text-[#14161A] dark:text-[#F3F5F8]">
                  {formatTemp(day.maxTempC, tempUnit)}
                </span>
                <span className="text-slate-400 dark:text-slate-500">
                  {formatTemp(day.minTempC, tempUnit)}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {days.some((d) => d.source === 'open-meteo') && (
        <p className="mt-2.5 text-[11px] text-slate-400 dark:text-slate-500">
          Days 1–3 from wttr.in · Days 4–7 extended via Open-Meteo for the same coordinates
        </p>
      )}
    </div>
  );
}
