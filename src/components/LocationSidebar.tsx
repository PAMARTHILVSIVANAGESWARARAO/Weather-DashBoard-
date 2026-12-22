import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bookmark,
  Code2,
  Compass,
  LayoutGrid,
  Loader2,
  MapPin,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import type { GeocodingResult } from '../types/weather';
import { searchLocations } from '../services/weatherApi';

export type PageId = 'general' | 'guide' | 'hourly' | 'places' | 'api' | 'settings';

const NAV_ITEMS: { id: PageId; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'general', label: 'General', icon: LayoutGrid },
  { id: 'guide', label: 'Daily Guide', icon: Compass },
  { id: 'hourly', label: 'Hourly', icon: Activity },
  { id: 'places', label: 'Places', icon: Bookmark },
  { id: 'api', label: 'API & Data', icon: Code2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface LocationSidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  theme: 'light' | 'dark';
  savedCount: number;
  recentSearches: string[];
  onSearchSelect: (query: string, displayName?: string) => void;
  onToggleTheme: () => void;
  onCloseMobile?: () => void;
}

export function LocationSidebar({
  activePage,
  onSelectPage,
  theme,
  savedCount,
  recentSearches,
  onSearchSelect,
  onToggleTheme,
  onCloseMobile,
}: LocationSidebarProps) {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const q = input.trim();
    if (q.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    const timer = window.setTimeout(async () => {
      setSearching(true);
      const list = await searchLocations(q);
      setResults(list);
      setSearching(false);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    onSearchSelect(q);
    setInput('');
    setIsOpen(false);
    onCloseMobile?.();
  };

  return (
    <aside className="w-[228px] xl:w-[244px] h-full shrink-0 bg-white dark:bg-[#101319] p-5 flex flex-col justify-between border-r border-slate-100 dark:border-[#1E2430]">
      <div className="space-y-6">
        {/* Brand Wordmark */}
        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => {
              onSelectPage('general');
              onCloseMobile?.();
            }}
            className="font-display text-xl font-semibold tracking-tight text-[#14161A] dark:text-white cursor-pointer whitespace-nowrap"
          >
            Skylight
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Search Input */}
        <div ref={boxRef} className="relative">
          <form onSubmit={handleSubmit} className="relative">
            <Search className="pointer-events-none h-4 w-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={input}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setInput(e.target.value);
                setIsOpen(true);
              }}
              placeholder="Search ..."
              aria-label="Search places"
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-slate-50 dark:bg-[#1A1F2B] text-sm text-[#14161A] dark:text-[#F1F3F7] placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-transparent focus:border-[#3B5BDB]/40 dark:focus:border-[#6082F7]/50 outline-none transition-colors"
            />
            {input && (
              <button
                type="button"
                onClick={() => setInput('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          <AnimatePresence>
            {isOpen && (input.trim().length >= 2 || recentSearches.length > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16 }}
                className="absolute left-0 right-0 top-11 z-40 rounded-2xl bg-white dark:bg-[#1C212C] border border-slate-200 dark:border-[#2C3445] shadow-xl overflow-hidden py-1.5"
              >
                {input.trim().length >= 2 ? (
                  searching ? (
                    <div className="px-4 py-3 text-xs text-slate-500 flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Searching...
                    </div>
                  ) : results.length > 0 ? (
                    results.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          onSearchSelect(r.name, r.name);
                          setInput('');
                          setIsOpen(false);
                          onCloseMobile?.();
                        }}
                        className="w-full px-3.5 py-2 text-left hover:bg-slate-50 dark:hover:bg-[#262D3B] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#14161A] dark:text-[#F1F3F7] truncate">
                            {r.name}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                            {[r.admin1, r.country].filter(Boolean).join(', ')}
                          </p>
                        </div>
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-slate-600" />
                      </button>
                    ))
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onSearchSelect(input.trim());
                        setInput('');
                        setIsOpen(false);
                        onCloseMobile?.();
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#262D3B] cursor-pointer"
                    >
                      Search “<span className="font-semibold">{input.trim()}</span>”
                    </button>
                  )
                ) : (
                  <div>
                    <p className="px-3.5 pt-1.5 pb-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      Recent
                    </p>
                    {recentSearches.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          onSearchSelect(q);
                          setIsOpen(false);
                          onCloseMobile?.();
                        }}
                        className="w-full px-3.5 py-1.5 text-left text-xs text-[#14161A] dark:text-[#E5E9F0] hover:bg-slate-50 dark:hover:bg-[#262D3B] flex items-center justify-between cursor-pointer"
                      >
                        <span className="truncate">{q}</span>
                        <Search className="h-3 w-3 text-slate-300 dark:text-slate-600 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Vertical Navigation */}
        <nav aria-label="Main navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPage(item.id);
                  onCloseMobile?.();
                }}
                className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'text-[#14161A] dark:text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#14161A] dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#181D27]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-bg"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-xl bg-slate-100 dark:bg-[#1E2432]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#3B5BDB] dark:text-[#7E9BFF]' : ''
                    }`}
                  />
                  {item.label}
                </span>
                {item.id === 'places' && (
                  <span className="relative z-10 text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                    {savedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Theme Toggle */}
      <button
        type="button"
        onClick={onToggleTheme}
        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1A1F2B] hover:bg-slate-100 dark:hover:bg-[#232A38] text-xs font-medium text-[#14161A] dark:text-[#E5E9F0] transition-colors cursor-pointer mt-6"
      >
        <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
        {theme === 'dark' ? (
          <Sun className="h-4 w-4 text-amber-300" />
        ) : (
          <Moon className="h-4 w-4 text-slate-500" />
        )}
      </button>
    </aside>
  );
}
