import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AlertCircle, MapPin, Menu, Plus, RefreshCw } from 'lucide-react';
import { ApiDataPage } from './components/ApiDataPage';
import { ForecastStrip } from './components/ForecastStrip';
import { CompassBadge, SunTimesCard, UvGauge, VerticalMeter } from './components/Gauges';
import { HourlyChart } from './components/HourlyChart';
import { LifestyleGrid } from './components/LifestyleGrid';
import { LocationsManager, getTagIcon } from './components/LocationsManager';
import { LocationSidebar, type PageId } from './components/LocationSidebar';
import { MainWeatherPanel } from './components/MainWeatherPanel';
import { SettingsPage } from './components/SettingsPage';
import { usePreferences } from './hooks/usePreferences';
import { fetchWeatherBundle } from './services/weatherApi';
import type { WeatherBundle } from './types/weather';
import {
  computeLifestyleAdvisories,
  formatDistance,
  formatSpeed,
  formatTemp,
  getClothingTip,
  getHumidityStatus,
  getUvStatus,
  getVisibilityStatus,
} from './utils/weatherLogic';

const PAGE_META: Record<PageId, { title: string; subtitle: string }> = {
  general: {
    title: 'General Overview',
    subtitle: '7-day forecast and today’s highlights',
  },
  guide: {
    title: 'Daily Conditions Guide',
    subtitle: 'Verdicts for clothes drying, planting, play, and travel',
  },
  hourly: {
    title: 'Hourly Timeline',
    subtitle: '3-hour forecast chart and weather ledger',
  },
  places: {
    title: 'Saved Places',
    subtitle: 'Add, modify, or delete Home, Office, Workspace, and Native places',
  },
  api: {
    title: 'API & Data',
    subtitle: 'Inspect live wttr.in JSON, copy snippets, and export CSV/JSON',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage native startup location, units, and theme',
  },
};

export default function App() {
  const {
    prefs,
    toggleTheme,
    setTempUnit,
    setSpeedUnit,
    saveNativeLocation,
    addSavedLocation,
    updateSavedLocation,
    toggleFavorite,
    removeFavorite,
    addRecentSearch,
    updateFavoriteSnapshot,
    resetPreferences,
  } = usePreferences();

  const [activePage, setActivePage] = useState<PageId>('general');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bundle, setBundle] = useState<WeatherBundle | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [nativeInput, setNativeInput] = useState(prefs.defaultLocation || 'Kurellagudem');

  const loadLocation = useCallback(
    async (
      query: string,
      options?: { forceRefresh?: boolean; displayOverride?: string; recordRecent?: boolean }
    ) => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchWeatherBundle(query, {
          forceRefresh: options?.forceRefresh,
          displayOverride: options?.displayOverride,
        });
        setBundle(data);
        setSelectedDayIndex(0);
        if (options?.recordRecent !== false) {
          addRecentSearch(options?.displayOverride || data.locationName);
        }
        updateFavoriteSnapshot(data.query, data.current.tempC, data.current.category);
        updateFavoriteSnapshot(data.locationName, data.current.tempC, data.current.category);
        if (data.fromCache) {
          setNotice('Showing cached snapshot. Click refresh for live data.');
        } else {
          setNotice(null);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not load weather data.';
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [addRecentSearch, updateFavoriteSnapshot]
  );

  // Load saved native location directly from wttr.in on startup
  useEffect(() => {
    loadLocation(prefs.defaultLocation || 'kurellagudem', { recordRecent: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedDay = bundle?.days[selectedDayIndex] || bundle?.days[0] || null;
  const nextDay = bundle?.days[selectedDayIndex + 1];

  const matchingSavedPlace = useMemo(() => {
    if (!bundle) return undefined;
    return prefs.favorites.find(
      (f) =>
        f.query.toLowerCase() === bundle.query.toLowerCase() ||
        f.label.toLowerCase() === bundle.locationName.toLowerCase()
    );
  }, [bundle, prefs.favorites]);

  const advisories = useMemo(() => {
    if (!selectedDay) return [];
    return computeLifestyleAdvisories(
      selectedDay,
      nextDay,
      selectedDayIndex === 0 ? bundle?.airQuality ?? null : null,
      prefs.tempUnit
    );
  }, [selectedDay, nextDay, selectedDayIndex, bundle?.airQuality, prefs.tempUnit]);

  const clothingTip = useMemo(() => {
    if (!selectedDay) return '';
    const refTemp = selectedDayIndex === 0 && bundle ? bundle.current.tempC : selectedDay.avgTempC;
    const feels =
      selectedDayIndex === 0 && bundle
        ? bundle.current.feelsLikeC
        : selectedDay.hourly[4]?.feelsLikeC ?? refTemp;
    const hasHaze =
      selectedDay.category === 'haze' || selectedDay.weatherDesc.toLowerCase().includes('smok');
    return getClothingTip(refTemp, feels, selectedDay.uvIndex, selectedDay.chanceOfRain, hasHaze);
  }, [selectedDay, selectedDayIndex, bundle]);

  const highlightUv =
    selectedDayIndex === 0 && bundle ? bundle.current.uvIndex : selectedDay?.uvIndex ?? 0;
  const highlightWind =
    selectedDayIndex === 0 && bundle ? bundle.current.windKmph : selectedDay?.maxWindKmph ?? 0;
  const highlightWindDir =
    selectedDayIndex === 0 && bundle ? bundle.current.windDir16 : selectedDay?.windDir16 ?? 'E';
  const highlightWindDeg =
    selectedDayIndex === 0 && bundle ? bundle.current.windDirDeg : selectedDay?.windDirDeg ?? 90;
  const highlightHumidity =
    selectedDayIndex === 0 && bundle ? bundle.current.humidity : selectedDay?.avgHumidity ?? 0;
  const highlightVis =
    selectedDayIndex === 0 && bundle ? bundle.current.visibilityKm : selectedDay?.avgVisibilityKm ?? 10;
  const highlightPressure =
    selectedDayIndex === 0 && bundle ? bundle.current.pressureHpa : selectedDay?.avgPressureHpa ?? 1013;

  const uvMeta = getUvStatus(highlightUv);
  const aqi = selectedDayIndex === 0 ? bundle?.airQuality ?? null : null;

  const handleNativeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nativeInput.trim() || 'kurellagudem';
    saveNativeLocation(clean, clean);
    loadLocation(clean, { forceRefresh: true, displayOverride: clean });
    setNotice(`Native location saved locally as ${clean}.`);
  };

  const handleSearchJump = (q: string, name?: string) => {
    loadLocation(q, { displayOverride: name, forceRefresh: true });
    if (activePage === 'places' || activePage === 'settings' || activePage === 'api') {
      setActivePage('general');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#E8EAEE] dark:bg-[#0A0C10] text-[#14161A] dark:text-[#F1F3F7] lg:p-4 xl:p-6 transition-colors duration-200 flex items-stretch justify-center">
        {/* 3-Vertical-Section Dashboard Frame */}
        <div className="w-full max-w-[1560px] lg:rounded-[28px] overflow-hidden bg-[#F6F6F9] dark:bg-[#161A23] shadow-[0_24px_70px_-30px_rgba(15,23,42,0.18)] dark:shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)] flex flex-col lg:flex-row min-h-screen lg:min-h-[820px]">
          {/* SECTION 1: Desktop Navigation Sidebar */}
          <div className="hidden lg:flex shrink-0">
            <LocationSidebar
              activePage={activePage}
              onSelectPage={setActivePage}
              theme={prefs.theme}
              savedCount={prefs.favorites.length}
              recentSearches={prefs.recentSearches}
              onSearchSelect={handleSearchJump}
              onToggleTheme={toggleTheme}
            />
          </div>

          {/* Mobile Sidebar Slide-Over */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] lg:hidden"
                />
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="fixed inset-y-0 left-0 z-50 lg:hidden shadow-2xl"
                >
                  <LocationSidebar
                    activePage={activePage}
                    onSelectPage={setActivePage}
                    theme={prefs.theme}
                    savedCount={prefs.favorites.length}
                    recentSearches={prefs.recentSearches}
                    onSearchSelect={handleSearchJump}
                    onToggleTheme={toggleTheme}
                    onCloseMobile={() => setMobileMenuOpen(false)}
                  />
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Compact Mobile Header (shown below lg) */}
          <div className="lg:hidden flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-[#101319] border-b border-slate-100 dark:border-[#1E2430]">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="h-9 w-9 rounded-xl bg-slate-50 dark:bg-[#1A1F2B] flex items-center justify-center text-[#14161A] dark:text-white cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>
              <span className="font-display text-lg font-semibold text-[#14161A] dark:text-white">
                Skylight
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {(['C', 'F'] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setTempUnit(unit)}
                  className={`h-8 w-8 rounded-full text-xs font-semibold cursor-pointer ${
                    prefs.tempUnit === unit
                      ? 'bg-[#14161A] text-white dark:bg-white dark:text-[#14161A]'
                      : 'bg-slate-100 dark:bg-[#1C212C] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  °{unit}
                </button>
              ))}
            </div>
          </div>

          {/* SECTION 2: Main Page Content Workspace (General Overview & other tabs) */}
          <main className="flex-1 min-w-0 p-5 sm:p-6 lg:p-7 xl:p-8 flex flex-col gap-5">
            {/* Workspace Top Bar */}
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#14161A] dark:text-white leading-tight truncate">
                  {PAGE_META[activePage].title}
                </h1>
                <p className="text-xs text-slate-400 dark:text-slate-500 hidden sm:block truncate mt-0.5">
                  {PAGE_META[activePage].subtitle}
                </p>
              </div>

              <div className="hidden lg:flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 mr-1">
                  {(['C', 'F'] as const).map((unit) => {
                    const active = prefs.tempUnit === unit;
                    return (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setTempUnit(unit)}
                        aria-label={`Switch to ${unit === 'C' ? 'Celsius' : 'Fahrenheit'}`}
                        aria-pressed={active}
                        className={`h-9 w-9 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#14161A] text-white dark:bg-white dark:text-[#14161A] shadow-sm'
                            : 'bg-white dark:bg-[#1C212C] text-[#14161A] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#252C3B]'
                        }`}
                      >
                        °{unit}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    bundle &&
                    loadLocation(bundle.query, {
                      forceRefresh: true,
                      displayOverride: bundle.locationName,
                    })
                  }
                  disabled={isLoading}
                  title="Refresh live weather"
                  aria-label="Refresh live weather"
                  className="h-9 w-9 rounded-full bg-white dark:bg-[#1C212C] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#252C3B] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </header>

            {/* Native Location Setup Card (until confirmed) */}
            <AnimatePresence>
              {!prefs.nativeLocationSet && activePage !== 'settings' && (
                <motion.form
                  onSubmit={handleNativeSubmit}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl bg-white dark:bg-[#1C212C] border border-slate-200/80 dark:border-[#2A3242] px-4 py-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 text-sm text-[#14161A] dark:text-[#E5E9F0]">
                    <MapPin className="h-4 w-4 text-[#3B5BDB] dark:text-[#6082F7] shrink-0" />
                    <span>Save your native location locally to load weather on startup.</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="text"
                      value={nativeInput}
                      onChange={(e) => setNativeInput(e.target.value)}
                      placeholder="e.g. Kurellagudem"
                      aria-label="Native location name"
                      className="input input-sm w-44 bg-slate-50 dark:bg-[#141821] border-slate-200 dark:border-[#2C3445] text-[#14161A] dark:text-[#F1F3F7]"
                    />
                    <button
                      type="submit"
                      className="btn btn-sm bg-[#14161A] dark:bg-white text-white dark:text-[#14161A] border-0 hover:opacity-90 rounded-lg whitespace-nowrap"
                    >
                      Save Native
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Quick Saved Locations Bar */}
            {(activePage === 'general' || activePage === 'guide' || activePage === 'hourly') && (
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 text-xs">
                {prefs.favorites.map((fav) => {
                  const Icon = getTagIcon(fav.tag);
                  const isCurrent =
                    bundle?.query.toLowerCase() === fav.query.toLowerCase() ||
                    bundle?.locationName.toLowerCase() === fav.label.toLowerCase();
                  return (
                    <button
                      key={fav.id}
                      type="button"
                      onClick={() => loadLocation(fav.query, { displayOverride: fav.label })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                        isCurrent
                          ? 'bg-white dark:bg-[#232938] border-[#3B5BDB]/40 dark:border-[#6082F7]/50 text-[#14161A] dark:text-white font-semibold shadow-sm'
                          : 'bg-white/60 dark:bg-[#1C212C]/80 border-transparent hover:border-slate-200 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 ${
                          fav.tag === 'Native'
                            ? 'text-amber-500'
                            : isCurrent
                            ? 'text-[#3B5BDB] dark:text-[#7E9BFF]'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      <span>{fav.tag}:</span>
                      <span>{fav.label}</span>
                      {typeof fav.lastTempC === 'number' && (
                        <span className="text-slate-400 dark:text-slate-500 font-normal ml-0.5">
                          {formatTemp(fav.lastTempC, prefs.tempUnit)}
                        </span>
                      )}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setActivePage('places')}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-[#3B5BDB] dark:hover:text-[#7E9BFF] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Manage
                </button>
              </div>
            )}

            {/* Error & Notice Banners */}
            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-900/50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-rose-800 dark:text-rose-200"
              >
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    loadLocation(bundle?.query || prefs.defaultLocation, { forceRefresh: true })
                  }
                  className="btn btn-xs bg-rose-600 text-white border-0 hover:bg-rose-700"
                >
                  Retry
                </button>
              </div>
            )}

            {notice && !error && (
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
                <span>{notice}</span>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  className="underline hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Active Page Content */}
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                {activePage === 'general' && (
                  <motion.div
                    key="page-general"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    {/* 7-Day Forecast Strip */}
                    {isLoading && !bundle ? (
                      <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
                        {Array.from({ length: 7 }).map((_, i) => (
                          <div
                            key={i}
                            className="h-36 rounded-2xl bg-white/70 dark:bg-[#1C212C] animate-pulse"
                          />
                        ))}
                      </div>
                    ) : bundle ? (
                      <ForecastStrip
                        days={bundle.days}
                        selectedIndex={selectedDayIndex}
                        tempUnit={prefs.tempUnit}
                        onSelectDay={setSelectedDayIndex}
                      />
                    ) : null}

                    {/* Today's Highlights 3x2 Grid */}
                    {selectedDay && (
                      <section aria-labelledby="highlights-heading">
                        <div className="flex items-center justify-between gap-2 mb-3.5">
                          <h2
                            id="highlights-heading"
                            className="font-display text-lg font-semibold text-[#14161A] dark:text-[#F3F5F8]"
                          >
                            {selectedDayIndex === 0
                              ? "Today's Highlights"
                              : `${selectedDay.dayFull}'s Highlights`}
                          </h2>
                          {selectedDayIndex > 0 && (
                            <button
                              type="button"
                              onClick={() => setSelectedDayIndex(0)}
                              className="text-xs font-medium text-[#3B5BDB] dark:text-[#7E9BFF] hover:underline cursor-pointer"
                            >
                              Back to today
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                          <div className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 flex flex-col justify-between min-h-[190px]">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-slate-400 dark:text-slate-500">UV Index</span>
                              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                                {uvMeta.label}
                              </span>
                            </div>
                            <UvGauge value={highlightUv} />
                            <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-2">
                              {uvMeta.tip}
                            </p>
                          </div>

                          <div className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 flex flex-col justify-between min-h-[190px]">
                            <span className="text-sm text-slate-400 dark:text-slate-500">Wind Status</span>
                            <div className="my-2">
                              <span className="font-display text-[42px] font-medium leading-none tracking-tight tabular-nums text-[#14161A] dark:text-[#F5F7FA]">
                                {formatSpeed(highlightWind, prefs.speedUnit).split(' ')[0]}
                              </span>
                              <span className="text-base text-slate-500 dark:text-slate-400 ml-1.5">
                                {prefs.speedUnit === 'mph' ? 'mph' : 'km/h'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <CompassBadge direction={highlightWindDir} degrees={highlightWindDeg} />
                              <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                                Gusts {formatSpeed(selectedDay.maxGustKmph, prefs.speedUnit)}
                              </span>
                            </div>
                          </div>

                          <div className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 flex flex-col min-h-[190px]">
                            <span className="text-sm text-slate-400 dark:text-slate-500 mb-2">
                              Sunrise & Sunset
                            </span>
                            <SunTimesCard
                              sunrise={selectedDay.sunrise}
                              sunset={selectedDay.sunset}
                              isToday={selectedDayIndex === 0}
                            />
                          </div>

                          <div className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 flex items-center justify-between min-h-[160px] gap-4">
                            <div className="flex flex-col justify-between h-full">
                              <span className="text-sm text-slate-400 dark:text-slate-500">Humidity</span>
                              <div className="my-2">
                                <span className="font-display text-[44px] font-medium leading-none tabular-nums text-[#14161A] dark:text-[#F5F7FA]">
                                  {highlightHumidity}
                                </span>
                                <span className="text-xl text-slate-500 dark:text-slate-400 ml-1">%</span>
                              </div>
                              <span className="text-sm text-[#14161A] dark:text-[#DDE2EC]">
                                {getHumidityStatus(highlightHumidity)}
                              </span>
                            </div>
                            <VerticalMeter value={highlightHumidity} max={100} />
                          </div>

                          <div className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 flex flex-col justify-between min-h-[160px]">
                            <span className="text-sm text-slate-400 dark:text-slate-500">Visibility</span>
                            <div className="my-2">
                              <span className="font-display text-[44px] font-medium leading-none tabular-nums text-[#14161A] dark:text-[#F5F7FA]">
                                {formatDistance(highlightVis, prefs.speedUnit).split(' ')[0]}
                              </span>
                              <span className="text-base text-slate-500 dark:text-slate-400 ml-1.5">
                                {prefs.speedUnit === 'mph' ? 'mi' : 'km'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="text-[#14161A] dark:text-[#DDE2EC]">
                                {getVisibilityStatus(highlightVis)}
                              </span>
                              <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                                {highlightPressure} hPa
                              </span>
                            </div>
                          </div>

                          <div className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 flex items-center justify-between min-h-[160px] gap-4">
                            <div className="flex flex-col justify-between h-full">
                              <span className="text-sm text-slate-400 dark:text-slate-500">
                                {aqi ? 'Air Quality' : 'Cloud & Pressure'}
                              </span>
                              <div className="my-2">
                                {aqi ? (
                                  <span className="font-display text-[44px] font-medium leading-none tabular-nums text-[#14161A] dark:text-[#F5F7FA]">
                                    {aqi.usAqi}
                                  </span>
                                ) : (
                                  <>
                                    <span className="font-display text-[42px] font-medium leading-none tabular-nums text-[#14161A] dark:text-[#F5F7FA]">
                                      {selectedDay.avgCloudCover}
                                    </span>
                                    <span className="text-xl text-slate-500 dark:text-slate-400 ml-1">%</span>
                                  </>
                                )}
                              </div>
                              <span className="text-sm text-[#14161A] dark:text-[#DDE2EC]">
                                {aqi ? (
                                  <>
                                    {aqi.category}
                                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-1.5 tabular-nums">
                                      PM2.5 {aqi.pm25}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    {selectedDay.sunHours}h sun
                                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-1.5 tabular-nums">
                                      {highlightPressure} hPa
                                    </span>
                                  </>
                                )}
                              </span>
                            </div>
                            <VerticalMeter
                              value={aqi ? aqi.usAqi : selectedDay.avgCloudCover}
                              max={aqi ? 200 : 100}
                              accentClass={
                                aqi && aqi.usAqi > 150
                                  ? 'bg-rose-500'
                                  : aqi && aqi.usAqi > 100
                                  ? 'bg-amber-500'
                                  : 'bg-[#3B5BDB] dark:bg-[#6082F7]'
                              }
                            />
                          </div>
                        </div>
                      </section>
                    )}
                  </motion.div>
                )}

                {activePage === 'guide' && (
                  <motion.div
                    key="page-guide"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    {bundle && (
                      <ForecastStrip
                        days={bundle.days}
                        selectedIndex={selectedDayIndex}
                        tempUnit={prefs.tempUnit}
                        onSelectDay={setSelectedDayIndex}
                      />
                    )}
                    {selectedDay && (
                      <LifestyleGrid
                        advisories={advisories}
                        clothingTip={clothingTip}
                        dayLabel={selectedDayIndex === 0 ? 'today' : selectedDay.dayFull}
                      />
                    )}
                  </motion.div>
                )}

                {activePage === 'hourly' && (
                  <motion.div
                    key="page-hourly"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    {bundle && (
                      <ForecastStrip
                        days={bundle.days}
                        selectedIndex={selectedDayIndex}
                        tempUnit={prefs.tempUnit}
                        onSelectDay={setSelectedDayIndex}
                      />
                    )}
                    {selectedDay && (
                      <>
                        <HourlyChart
                          hourly={selectedDay.hourly}
                          tempUnit={prefs.tempUnit}
                          speedUnit={prefs.speedUnit}
                          dayLabel={
                            selectedDayIndex === 0
                              ? 'Today'
                              : `${selectedDay.dayFull}, ${selectedDay.dateLabel}`
                          }
                        />
                        <section className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6">
                          <h3 className="font-display text-base font-semibold text-[#14161A] dark:text-[#F3F5F8] mb-1">
                            Hourly Weather Ledger
                          </h3>
                          <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
                            {selectedDay.dayFull}, {selectedDay.dateLabel} · Moon:{' '}
                            {selectedDay.moonPhase} ({selectedDay.moonIllumination}%) · Sun hours:{' '}
                            {selectedDay.sunHours}h
                          </p>
                          <div className="overflow-x-auto">
                            <table className="table table-sm w-full text-xs">
                              <thead>
                                <tr className="text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-[#262D3B]">
                                  <th className="font-medium">Time</th>
                                  <th className="font-medium">Condition</th>
                                  <th className="font-medium text-right">Temp</th>
                                  <th className="font-medium text-right">Humidity</th>
                                  <th className="font-medium text-right">Rain %</th>
                                  <th className="font-medium text-right">Wind</th>
                                  <th className="font-medium text-right">Visibility</th>
                                  <th className="font-medium text-right">Solar</th>
                                </tr>
                              </thead>
                              <tbody>
                                {selectedDay.hourly.map((h) => (
                                  <tr
                                    key={h.timeLabel}
                                    className="border-b border-slate-50 dark:border-[#202633] hover:bg-slate-50/70 dark:hover:bg-[#232938]/50 tabular-nums"
                                  >
                                    <td className="font-medium text-[#14161A] dark:text-[#E5E9F0] whitespace-nowrap">
                                      {h.timeLabel}
                                    </td>
                                    <td className="text-slate-600 dark:text-slate-300 capitalize">
                                      {h.weatherDesc}
                                    </td>
                                    <td className="text-right font-semibold text-[#14161A] dark:text-white">
                                      {formatTemp(h.tempC, prefs.tempUnit, true)}
                                    </td>
                                    <td className="text-right text-slate-500 dark:text-slate-400">
                                      {h.humidity}%
                                    </td>
                                    <td className="text-right text-[#3B5BDB] dark:text-[#7E9BFF]">
                                      {h.chanceOfRain}%
                                    </td>
                                    <td className="text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                      {formatSpeed(h.windKmph, prefs.speedUnit)}
                                    </td>
                                    <td className="text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                      {formatDistance(h.visibilityKm, prefs.speedUnit)}
                                    </td>
                                    <td className="text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                      {Math.round(h.shortRad)} W/m²
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </section>
                      </>
                    )}
                  </motion.div>
                )}

                {activePage === 'places' && (
                  <motion.div
                    key="page-places"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <LocationsManager
                      favorites={prefs.favorites}
                      activeQuery={bundle?.query}
                      defaultLocation={prefs.defaultLocation}
                      tempUnit={prefs.tempUnit}
                      onViewLocation={(q, name) => {
                        loadLocation(q, { displayOverride: name });
                        setActivePage('general');
                      }}
                      onAddLocation={addSavedLocation}
                      onUpdateLocation={updateSavedLocation}
                      onDeleteLocation={removeFavorite}
                      onSetNative={(q, label) => {
                        saveNativeLocation(q, label);
                        setNotice(`Native location set to ${label}.`);
                      }}
                    />
                  </motion.div>
                )}

                {activePage === 'api' && (
                  <motion.div
                    key="page-api"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <ApiDataPage bundle={bundle} defaultLocation={prefs.defaultLocation} />
                  </motion.div>
                )}

                {activePage === 'settings' && (
                  <motion.div
                    key="page-settings"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <SettingsPage
                      prefs={prefs}
                      onToggleTheme={toggleTheme}
                      onSetTempUnit={setTempUnit}
                      onSetSpeedUnit={setSpeedUnit}
                      onSaveNative={(q, label) => {
                        saveNativeLocation(q, label);
                        setNotice(`Native location saved locally as ${label}.`);
                      }}
                      onLoadLocation={(q, label) => loadLocation(q, { displayOverride: label })}
                      onResetPrefs={resetPreferences}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quiet Footer */}
            <footer className="pt-3 border-t border-slate-200/70 dark:border-[#232A38] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-500">
              <span>
                Skylight Weather · Live data from wttr.in & Open-Meteo
                {bundle?.observationTime ? ` · Observed ${bundle.observationTime}` : ''}
              </span>
              <span>
                {bundle ? `wttr.in/${bundle.query.toLowerCase()}?format=j1` : ''}
              </span>
            </footer>
          </main>

          {/* SECTION 3: Dedicated Current Weather Vertical Section */}
          <MainWeatherPanel
            bundle={bundle}
            selectedDay={selectedDay}
            selectedDayIndex={selectedDayIndex}
            tempUnit={prefs.tempUnit}
            isLoading={isLoading}
            isFavorite={Boolean(matchingSavedPlace)}
            activeTag={matchingSavedPlace?.tag}
            onToggleFavorite={() => {
              if (!bundle) return;
              toggleFavorite({
                query: bundle.query,
                label: bundle.locationName,
                tag: 'Other',
                region: bundle.region,
                country: bundle.country,
                lastTempC: bundle.current.tempC,
                lastCategory: bundle.current.category,
              });
            }}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
