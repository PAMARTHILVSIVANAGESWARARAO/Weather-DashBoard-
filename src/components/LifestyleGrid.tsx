import { motion } from 'framer-motion';
import {
  Car,
  Compass,
  Footprints,
  Moon,
  Shirt,
  Sprout,
  Sun,
  Wind,
} from 'lucide-react';
import type { AdvisoryRating, LifestyleAdvisory } from '../types/weather';

interface LifestyleGridProps {
  advisories: LifestyleAdvisory[];
  clothingTip: string;
  dayLabel: string;
}

const ICONS: Record<string, typeof Shirt> = {
  laundry: Shirt,
  planting: Sprout,
  play: Sun,
  travel: Compass,
  exercise: Footprints,
  ventilation: Wind,
  carwash: Car,
  stargazing: Moon,
};

const RATING_TEXT_CLASS: Record<AdvisoryRating, string> = {
  Ideal: 'text-emerald-700 dark:text-emerald-400',
  Good: 'text-[#3B5BDB] dark:text-[#7E9BFF]',
  Fair: 'text-amber-700 dark:text-amber-400',
  Caution: 'text-orange-700 dark:text-orange-400',
  Avoid: 'text-rose-700 dark:text-rose-400',
};

export function LifestyleGrid({ advisories, clothingTip, dayLabel }: LifestyleGridProps) {
  return (
    <section aria-labelledby="lifestyle-heading">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
        <div>
          <h2
            id="lifestyle-heading"
            className="font-display text-lg font-semibold text-[#14161A] dark:text-[#F3F5F8]"
          >
            Daily Conditions Guide
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Practical verdicts for {dayLabel} calculated from humidity, rain risk, UV, wind, and visibility
          </p>
        </div>
      </div>

      {/* Subtle Clothing & Comfort summary row */}
      <div className="mb-4 rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_10px_-6px_rgba(15,23,42,0.08)] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-400 dark:text-slate-500 shrink-0">
          What to wear
        </span>
        <span className="text-sm text-[#14161A] dark:text-[#E5E9F0]">{clothingTip}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {advisories.map((item, idx) => {
          const Icon = ICONS[item.id] || Sun;
          return (
            <motion.article
              key={`${dayLabel}-${item.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="text-xs font-medium">{item.title}</span>
                  </div>
                  <span className={`text-xs font-semibold ${RATING_TEXT_CLASS[item.rating]}`}>
                    {item.rating}
                  </span>
                </div>

                <h3 className="font-display text-[15px] font-semibold text-[#14161A] dark:text-[#F3F5F8] leading-snug">
                  {item.headline}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#262D3B] flex flex-col gap-1 text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                <span>Best window · {item.bestWindow}</span>
                <span>{item.metrics}</span>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
