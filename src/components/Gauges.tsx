import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Navigation } from 'lucide-react';
import { getDaylightInfo } from '../utils/weatherLogic';

export function UvGauge({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(12, value));
  const pct = clamped / 12;
  // Semi-circle path from (18, 92) to (162, 92), radius 72
  const radius = 72;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  return (
    <div className="relative flex flex-col items-center justify-center pt-1">
      <svg viewBox="0 0 180 105" className="w-full max-w-[196px] overflow-visible" aria-hidden="true">
        {/* Track arc */}
        <path
          d="M 18 92 A 72 72 0 0 1 162 92"
          fill="none"
          stroke="currentColor"
          strokeWidth="14"
          strokeLinecap="butt"
          className="text-slate-100 dark:text-slate-800"
        />
        {/* Active arc */}
        <motion.path
          d="M 18 92 A 72 72 0 0 1 162 92"
          fill="none"
          stroke="#F5A623"
          strokeWidth="14"
          strokeLinecap="butt"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        />
        {/* Tick labels */}
        <text x="58" y="14" textAnchor="middle" className="fill-slate-400 dark:fill-slate-500 text-[11px] font-medium tabular-nums">
          6
        </text>
        <text x="122" y="14" textAnchor="middle" className="fill-slate-400 dark:fill-slate-500 text-[11px] font-medium tabular-nums">
          9
        </text>
        <text x="172" y="58" textAnchor="middle" className="fill-slate-400 dark:fill-slate-500 text-[11px] font-medium tabular-nums">
          12
        </text>
      </svg>
      <span className="font-display text-4xl font-semibold tabular-nums text-[#14161A] dark:text-[#F3F5F8] -mt-10 leading-none">
        {clamped}
      </span>
    </div>
  );
}

export function VerticalMeter({
  value,
  max,
  accentClass = 'bg-[#3B5BDB] dark:bg-[#6082F7]',
}: {
  value: number;
  max: number;
  accentClass?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  // Bottom offset from 6% to 74% inside track
  const bottomPct = 8 + pct * 0.66;

  return (
    <div
      className="relative h-20 w-7 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 shrink-0"
      aria-hidden="true"
    >
      <motion.span
        className={`absolute left-1/2 -translate-x-1/2 h-4 w-4 rounded-full shadow-sm ${accentClass}`}
        initial={{ bottom: '8%' }}
        animate={{ bottom: `${bottomPct}%` }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}

export function CompassBadge({
  direction,
  degrees,
}: {
  direction: string;
  degrees: number;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[#3B5BDB] dark:text-[#6082F7]">
        <Navigation
          className="h-3.5 w-3.5 transition-transform duration-500"
          style={{ transform: `rotate(${degrees}deg)` }}
        />
      </span>
      <span className="text-sm font-medium text-[#14161A] dark:text-[#E8ECF2] tabular-nums">
        {direction}
        <span className="text-slate-400 dark:text-slate-500 font-normal ml-1.5">
          {degrees}°
        </span>
      </span>
    </div>
  );
}

export function SunTimesCard({
  sunrise,
  sunset,
  isToday,
}: {
  sunrise: string;
  sunset: string;
  isToday: boolean;
}) {
  const info = getDaylightInfo(sunrise, sunset);

  return (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-3.5 mt-1">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-amber-500 dark:text-amber-400">
            <ArrowUp className="h-4 w-4 stroke-[2.25]" />
          </span>
          <div>
            <p className="font-display text-[17px] font-semibold tabular-nums leading-tight text-[#14161A] dark:text-[#F3F5F8]">
              {sunrise}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">Sunrise</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400">
            <ArrowDown className="h-4 w-4 stroke-[2.25]" />
          </span>
          <div>
            <p className="font-display text-[17px] font-semibold tabular-nums leading-tight text-[#14161A] dark:text-[#F3F5F8]">
              {sunset}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">Sunset</p>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5 tabular-nums">
          <span>Daylight {info.durationLabel}</span>
          {isToday && <span>{info.statusLabel}</span>}
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-amber-400"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: isToday ? info.progress : 0.5 }}
            style={{ transformOrigin: 'left' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
