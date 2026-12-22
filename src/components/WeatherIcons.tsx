import { motion } from 'framer-motion';
import type { WeatherCategory } from '../types/weather';

interface WeatherIllustrationProps {
  category: WeatherCategory;
  size?: number;
  animate?: boolean;
  className?: string;
}

/**
 * Custom editorial weather artwork inspired by the reference aesthetic:
 * warm golden sun gradients, soft cloud outlines, and crisp cobalt vertical rain bars.
 */
export function WeatherIllustration({
  category,
  size = 160,
  animate = true,
  className = '',
}: WeatherIllustrationProps) {
  const uid = `wi-${category}-${size}`;

  if (category === 'clear') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-sun`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE173" />
            <stop offset="65%" stopColor="#FFC83B" />
            <stop offset="100%" stopColor="#F5A623" />
          </radialGradient>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFC83B" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFC83B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <motion.circle
          cx="60"
          cy="60"
          r="48"
          fill={`url(#${uid}-glow)`}
          animate={animate ? { scale: [1, 1.07, 1], opacity: [0.85, 1, 0.85] } : undefined}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '60px 60px' }}
        />
        <motion.circle
          cx="60"
          cy="60"
          r="30"
          fill={`url(#${uid}-sun)`}
          animate={animate ? { scale: [1, 1.03, 1] } : undefined}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '60px 60px' }}
        />
      </svg>
    );
  }

  if (category === 'partly-cloudy') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-sun`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE37A" />
            <stop offset="70%" stopColor="#FFC83B" />
            <stop offset="100%" stopColor="#F5A623" />
          </radialGradient>
        </defs>
        <motion.path
          d="M34 62C24 62 16 54 16 44C16 34.8 22.8 27.2 31.6 26.2C34.4 17.8 42.2 12 51.4 12C63 12 72.4 21.4 72.4 33"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          className="text-slate-300 dark:text-slate-600"
          animate={animate ? { x: [0, 3, 0] } : undefined}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx="64"
          cy="60"
          r="29"
          fill={`url(#${uid}-sun)`}
          animate={animate ? { y: [0, -2.5, 0] } : undefined}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    );
  }

  if (category === 'cloudy') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <motion.path
          d="M36 78H84C95 78 104 69 104 58C104 47.7 96.2 39.2 86.2 38.1C83.5 26 72.8 17 60 17C46.7 17 35.6 26.7 33.4 39.4C24.7 41.2 18 49 18 58.3C18 69.2 26.1 78 36 78Z"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinejoin="round"
          className="text-slate-300 dark:text-slate-500"
          animate={animate ? { x: [0, 3, 0] } : undefined}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M44 91H78C86 91 92 85 92 77C92 69.6 86.4 63.5 79.2 62.7C77 54 69.2 48 60 48C50.3 48 42.3 54.9 40.7 64C34.5 65.5 30 70.8 30 77.2C30 84.8 36.2 91 44 91Z"
          fill="currentColor"
          className="text-slate-200/80 dark:text-slate-700/80"
          animate={animate ? { x: [0, -3, 0] } : undefined}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    );
  }

  if (category === 'haze') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-sun`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE17D" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#F5A623" stopOpacity="0.72" />
          </radialGradient>
        </defs>
        <circle cx="56" cy="48" r="24" fill={`url(#${uid}-sun)`} />
        {[
          { x1: 22, x2: 88, y: 60, delay: 0 },
          { x1: 30, x2: 100, y: 74, delay: 0.4 },
          { x1: 20, x2: 80, y: 88, delay: 0.8 },
        ].map((line, idx) => (
          <motion.line
            key={idx}
            x1={line.x1}
            y1={line.y}
            x2={line.x2}
            y2={line.y}
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            className={idx === 1 ? 'text-slate-400 dark:text-slate-400' : 'text-slate-300 dark:text-slate-600'}
            animate={animate ? { x: [0, idx % 2 === 0 ? 4 : -4, 0] } : undefined}
            transition={{ duration: 4.5, repeat: Infinity, delay: line.delay, ease: 'easeInOut' }}
          />
        ))}
      </svg>
    );
  }

  if (category === 'snow') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M28 52H78"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          className="text-slate-300 dark:text-slate-500"
        />
        <path
          d="M22 66H64"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          className="text-slate-300 dark:text-slate-500"
        />
        {[
          { cx: 58, cy: 82, r: 8, d: 0 },
          { cx: 82, cy: 68, r: 6.5, d: 0.5 },
          { cx: 86, cy: 90, r: 5.5, d: 1.0 },
        ].map((flake, i) => (
          <motion.g
            key={i}
            animate={animate ? { y: [0, 4, 0], rotate: [0, 20, 0] } : undefined}
            transition={{ duration: 3.4, repeat: Infinity, delay: flake.d, ease: 'easeInOut' }}
            style={{ transformOrigin: `${flake.cx}px ${flake.cy}px` }}
          >
            <line
              x1={flake.cx - flake.r}
              y1={flake.cy}
              x2={flake.cx + flake.r}
              y2={flake.cy}
              stroke="#3B82F6"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1={flake.cx}
              y1={flake.cy - flake.r}
              x2={flake.cx}
              y2={flake.cy + flake.r}
              stroke="#3B82F6"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </motion.g>
        ))}
      </svg>
    );
  }

  if (category === 'storm') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M34 62H86C95.4 62 103 54.4 103 45C103 36.2 96.3 29 87.8 28.1C85 18.2 76 11 65.2 11C53.6 11 44 19.6 42.3 30.8C34.2 31.8 28 38.7 28 47C28 55.3 30.7 62 34 62Z"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinejoin="round"
          className="text-slate-400 dark:text-slate-500"
        />
        <motion.path
          d="M64 56L52 78H64L56 102L78 72H64L72 56H64Z"
          fill="#F5A623"
          animate={animate ? { opacity: [1, 0.55, 1, 1] } : undefined}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        />
        {[40, 82].map((x, idx) => (
          <motion.line
            key={x}
            x1={x}
            y1="72"
            x2={x}
            y2="92"
            stroke="#3B5BDB"
            strokeWidth="4.5"
            strokeLinecap="round"
            animate={animate ? { y: [0, 5, 0], opacity: [0.65, 1, 0.65] } : undefined}
            transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.35, ease: 'easeInOut' }}
          />
        ))}
      </svg>
    );
  }

  // Default: 'rain' — iconic match to the user's reference image!
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-sun`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFE37A" />
          <stop offset="68%" stopColor="#FFC83B" />
          <stop offset="100%" stopColor="#F5A623" />
        </radialGradient>
      </defs>
      <path
        d="M34 62C24 62 16 54 16 44C16 35 22.8 27.6 31.4 26.4C34.2 18.2 42 12 51 12C62.2 12 71.2 21 71.2 32.2"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        className="text-slate-200 dark:text-slate-600"
      />
      <circle cx="58" cy="54" r="28" fill={`url(#${uid}-sun)`} />
      {[
        { x: 66, y1: 68, y2: 88, delay: 0 },
        { x: 75, y1: 62, y2: 96, delay: 0.2 },
        { x: 84, y1: 72, y2: 92, delay: 0.45 },
        { x: 93, y1: 64, y2: 102, delay: 0.1 },
      ].map((bar, i) => (
        <motion.line
          key={i}
          x1={bar.x}
          y1={bar.y1}
          x2={bar.x}
          y2={bar.y2}
          stroke="#3B5BDB"
          strokeWidth="4.6"
          strokeLinecap="round"
          className="dark:stroke-[#6082F7]"
          animate={animate ? { y: [0, 5, 0], opacity: [0.72, 1, 0.72] } : undefined}
          transition={{ duration: 1.7, repeat: Infinity, delay: bar.delay, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  );
}
