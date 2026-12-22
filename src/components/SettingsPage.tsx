import { useEffect, useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import type { UserPreferences } from '../types/weather';

interface SettingsPageProps {
  prefs: UserPreferences;
  onToggleTheme: () => void;
  onSetTempUnit: (unit: 'C' | 'F') => void;
  onSetSpeedUnit: (unit: 'kmh' | 'mph') => void;
  onSaveNative: (query: string, label: string) => void;
  onLoadLocation: (query: string, label?: string) => void;
  onResetPrefs: () => void;
}

export function SettingsPage({
  prefs,
  onToggleTheme,
  onSetTempUnit,
  onSetSpeedUnit,
  onSaveNative,
  onLoadLocation,
  onResetPrefs,
}: SettingsPageProps) {
  const [nativeDraft, setNativeDraft] = useState(prefs.defaultLocation);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setNativeDraft(prefs.defaultLocation);
  }, [prefs.defaultLocation]);

  const handleSaveNative = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nativeDraft.trim();
    if (!clean) return;
    onSaveNative(clean, clean);
    onLoadLocation(clean, clean);
    setSavedMsg(`Startup native location saved as ${clean}.`);
    window.setTimeout(() => setSavedMsg(null), 2600);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Native Location */}
      <section className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-[#14161A] dark:text-[#F3F5F8]">
          Native Location
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
          Stored in your browser’s localStorage and fetched directly from wttr.in on startup (no auto-detection).
        </p>

        <form onSubmit={handleSaveNative} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={nativeDraft}
            onChange={(e) => setNativeDraft(e.target.value)}
            placeholder="e.g. Kurellagudem"
            aria-label="Native location"
            className="input input-md flex-1 bg-slate-50 dark:bg-[#141821] border-slate-200 dark:border-[#2C3445] text-sm text-[#14161A] dark:text-[#F1F3F7]"
          />
          <button
            type="submit"
            className="btn btn-md bg-[#14161A] dark:bg-white text-white dark:text-[#14161A] border-0 hover:opacity-90"
          >
            Save Native Location
          </button>
        </form>
        {savedMsg && (
          <p className="mt-2.5 text-xs text-emerald-600 dark:text-emerald-400">{savedMsg}</p>
        )}
      </section>

      {/* Appearance & Units */}
      <section className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-[#14161A] dark:text-[#F3F5F8]">
          Appearance & Units
        </h2>

        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#262D3B]">
          <div>
            <p className="text-sm font-medium text-[#14161A] dark:text-[#F1F3F7]">Color theme</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Currently using {prefs.theme === 'dark' ? 'Dark' : 'Light'} mode
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="btn btn-sm bg-slate-100 dark:bg-[#252C3B] hover:bg-slate-200 dark:hover:bg-[#2E374A] text-[#14161A] dark:text-[#F1F3F7] border-0 gap-2"
          >
            {prefs.theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
            Switch to {prefs.theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#262D3B]">
          <div>
            <p className="text-sm font-medium text-[#14161A] dark:text-[#F1F3F7]">Temperature unit</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">Used across all cards and charts</p>
          </div>
          <div className="join">
            {(['C', 'F'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onSetTempUnit(u)}
                className={`btn btn-sm join-item ${
                  prefs.tempUnit === u
                    ? 'bg-[#14161A] text-white dark:bg-white dark:text-[#14161A] border-0'
                    : 'btn-ghost'
                }`}
              >
                °{u}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#14161A] dark:text-[#F1F3F7]">Wind & Visibility</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">Choose metric or imperial measurements</p>
          </div>
          <div className="join">
            <button
              type="button"
              onClick={() => onSetSpeedUnit('kmh')}
              className={`btn btn-sm join-item ${
                prefs.speedUnit === 'kmh'
                  ? 'bg-[#14161A] text-white dark:bg-white dark:text-[#14161A] border-0'
                  : 'btn-ghost'
              }`}
            >
              km/h · km
            </button>
            <button
              type="button"
              onClick={() => onSetSpeedUnit('mph')}
              className={`btn btn-sm join-item ${
                prefs.speedUnit === 'mph'
                  ? 'bg-[#14161A] text-white dark:bg-white dark:text-[#14161A] border-0'
                  : 'btn-ghost'
              }`}
            >
              mph · mi
            </button>
          </div>
        </div>
      </section>

      {/* Reset Local Preferences */}
      <section className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#14161A] dark:text-[#F3F5F8]">
              Reset Local Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Restores default settings and Kurellagudem as the native location.
            </p>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn btn-sm btn-ghost text-slate-500"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetPrefs();
                  onLoadLocation('kurellagudem', 'Kurellagudem');
                  setConfirmReset(false);
                }}
                className="btn btn-sm bg-rose-600 hover:bg-rose-700 text-white border-0"
              >
                Confirm Reset
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn btn-sm btn-ghost text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 gap-1.5 shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
