import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { NormalizedHour } from '../types/weather';
import { convertTempNum } from '../utils/weatherLogic';

type MetricKey = 'temp' | 'rain' | 'humidity' | 'wind' | 'uv' | 'solar';

interface HourlyChartProps {
  hourly: NormalizedHour[];
  tempUnit: 'C' | 'F';
  speedUnit: 'kmh' | 'mph';
  dayLabel: string;
}

const METRICS: { key: MetricKey; label: string; color: string }[] = [
  { key: 'temp', label: 'Temp', color: '#F5A623' },
  { key: 'rain', label: 'Rain %', color: '#3B5BDB' },
  { key: 'humidity', label: 'Humidity', color: '#0EA5E9' },
  { key: 'wind', label: 'Wind', color: '#10B981' },
  { key: 'uv', label: 'UV', color: '#F97316' },
  { key: 'solar', label: 'Solar', color: '#EAB308' },
];

export function HourlyChart({ hourly, tempUnit, speedUnit, dayLabel }: HourlyChartProps) {
  const [metric, setMetric] = useState<MetricKey>('temp');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeMeta = METRICS.find((m) => m.key === metric) || METRICS[0];

  const series = useMemo(() => {
    return hourly.map((h) => {
      switch (metric) {
        case 'temp': {
          const val = convertTempNum(h.tempC, tempUnit);
          return { label: h.timeLabel, val, display: `${val}°${tempUnit}`, sub: h.weatherDesc };
        }
        case 'rain':
          return { label: h.timeLabel, val: h.chanceOfRain, display: `${h.chanceOfRain}%`, sub: `${h.precipMm} mm` };
        case 'humidity':
          return { label: h.timeLabel, val: h.humidity, display: `${h.humidity}%`, sub: `Dew ${convertTempNum(h.dewPointC, tempUnit)}°` };
        case 'wind': {
          const val = speedUnit === 'mph' ? Math.round(h.windKmph * 0.621371 * 10) / 10 : h.windKmph;
          return { label: h.timeLabel, val, display: `${val} ${speedUnit === 'mph' ? 'mph' : 'km/h'}`, sub: `Gust ${speedUnit === 'mph' ? Math.round(h.windGustKmph * 0.621371) : h.windGustKmph}` };
        }
        case 'uv':
          return { label: h.timeLabel, val: h.uvIndex, display: `UV ${h.uvIndex}`, sub: `${h.cloudCover}% cloud` };
        case 'solar':
          return { label: h.timeLabel, val: Math.round(h.shortRad), display: `${Math.round(h.shortRad)} W/m²`, sub: `Cloud ${h.cloudCover}%` };
      }
    });
  }, [hourly, metric, tempUnit, speedUnit]);

  const width = 680;
  const height = 185;
  const padX = 28;
  const padTop = 26;
  const padBottom = 34;

  const { points, linePath, areaPath } = useMemo(() => {
    if (series.length === 0) {
      return { points: [], linePath: '', areaPath: '' };
    }
    const vals = series.map((s) => s.val);
    let minVal = Math.min(...vals);
    let maxVal = Math.max(...vals);
    if (metric === 'rain' || metric === 'humidity') {
      minVal = 0;
      maxVal = 100;
    } else if (metric === 'uv') {
      minVal = 0;
      maxVal = Math.max(10, maxVal);
    } else if (minVal === maxVal) {
      minVal -= 2;
      maxVal += 2;
    } else {
      const pad = (maxVal - minVal) * 0.16;
      minVal -= pad;
      maxVal += pad;
    }

    const innerW = width - padX * 2;
    const innerH = height - padTop - padBottom;
    const pts = series.map((s, idx) => {
      const x = series.length === 1 ? width / 2 : padX + (idx / (series.length - 1)) * innerW;
      const ratio = (s.val - minVal) / Math.max(0.001, maxVal - minVal);
      const y = padTop + (1 - ratio) * innerH;
      return { ...s, x, y };
    });

    // Smooth cubic bezier path
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    const area = `${d} L ${pts[pts.length - 1].x} ${height - padBottom} L ${pts[0].x} ${height - padBottom} Z`;
    return { points: pts, linePath: d, areaPath: area };
  }, [series, metric]);

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <section className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display text-base font-semibold text-[#14161A] dark:text-[#F3F5F8]">
            Hourly Timeline
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {dayLabel} · 3-hour forecast intervals
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-[#141821] overflow-x-auto max-w-full">
          {METRICS.map((m) => {
            const active = m.key === metric;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setMetric(m.key)}
                className={`relative px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#14161A] dark:text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#14161A] dark:hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hourly-metric-pill"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-lg bg-white dark:bg-[#262D3B] shadow-sm"
                  />
                )}
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {points.length > 0 ? (
        <div className="w-full overflow-x-auto">
          <div className="min-w-[500px] relative">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto block"
              onMouseLeave={() => setHoveredIdx(null)}
              role="img"
              aria-label={`Hourly ${activeMeta.label} chart for ${dayLabel}`}
            >
              <defs>
                <linearGradient id={`area-${metric}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={activeMeta.color} stopOpacity="0.24" />
                  <stop offset="100%" stopColor={activeMeta.color} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Subtle horizontal reference lines */}
              {[0.25, 0.5, 0.75].map((r) => {
                const y = padTop + r * (height - padTop - padBottom);
                return (
                  <line
                    key={r}
                    x1={padX}
                    x2={width - padX}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeDasharray="3 4"
                    className="text-slate-100 dark:text-slate-800"
                  />
                );
              })}

              <motion.path
                key={`area-${metric}`}
                d={areaPath}
                fill={`url(#area-${metric})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35 }}
              />

              <motion.path
                key={`line-${metric}`}
                d={linePath}
                fill="none"
                stroke={activeMeta.color}
                strokeWidth="2.8"
                strokeLinecap="round"
                initial={{ pathLength: 0.4, opacity: 0.6 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              />

              {points.map((pt, i) => {
                const isHover = hoveredIdx === i;
                return (
                  <g
                    key={pt.label}
                    onMouseEnter={() => setHoveredIdx(i)}
                    className="cursor-pointer"
                  >
                    {/* Wide invisible hit column */}
                    <rect
                      x={pt.x - 36}
                      y={0}
                      width={72}
                      height={height}
                      fill="transparent"
                    />
                    {isHover && (
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={padTop}
                        y2={height - padBottom}
                        stroke={activeMeta.color}
                        strokeOpacity="0.35"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHover ? 5.5 : 3.5}
                      fill={activeMeta.color}
                      stroke="white"
                      strokeWidth={isHover ? 2.5 : 1.5}
                      className="transition-all"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 11}
                      textAnchor="middle"
                      className="fill-[#14161A] dark:fill-[#E8ECF2] text-[11px] font-semibold tabular-nums"
                    >
                      {metric === 'solar' ? pt.val : pt.display.replace(`°${tempUnit}`, '°').replace(' km/h', '').replace(' mph', '').replace('UV ', '')}
                    </text>
                    <text
                      x={pt.x}
                      y={height - 10}
                      textAnchor="middle"
                      className="fill-slate-400 dark:fill-slate-500 text-[11px] font-medium tabular-nums"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {activePoint && (
              <div className="mt-1 flex items-center justify-between text-xs px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-[#141821] text-slate-600 dark:text-slate-300 tabular-nums">
                <span>
                  <strong className="text-[#14161A] dark:text-white">{activePoint.label}</strong>
                  {' · '}
                  {activePoint.display}
                </span>
                <span className="text-slate-400 dark:text-slate-500 capitalize">
                  {activePoint.sub}
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-400 py-8 text-center">No hourly breakdown available for this day.</p>
      )}
    </section>
  );
}
