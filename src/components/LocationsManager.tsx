import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Check,
  Home,
  Laptop,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { LocationTag, SavedLocation } from '../types/weather';
import { formatTemp } from '../utils/weatherLogic';

export const LOCATION_TAGS: { value: LocationTag; label: string; icon: typeof Home }[] = [
  { value: 'Home', label: 'Home', icon: Home },
  { value: 'Office', label: 'Office', icon: Briefcase },
  { value: 'Workspace', label: 'Workspace', icon: Laptop },
  { value: 'Native', label: 'Native', icon: Star },
  { value: 'Other', label: 'Other', icon: MapPin },
];

export function getTagIcon(tag: LocationTag) {
  switch (tag) {
    case 'Home':
      return Home;
    case 'Office':
      return Briefcase;
    case 'Workspace':
      return Laptop;
    case 'Native':
      return Star;
    default:
      return MapPin;
  }
}

interface LocationsManagerProps {
  favorites: SavedLocation[];
  activeQuery?: string;
  defaultLocation: string;
  tempUnit: 'C' | 'F';
  onViewLocation: (query: string, displayName?: string) => void;
  onAddLocation: (loc: Omit<SavedLocation, 'id'>) => void;
  onUpdateLocation: (id: string, updates: { query: string; label: string; tag: LocationTag }) => void;
  onDeleteLocation: (id: string) => void;
  onSetNative: (query: string, label: string) => void;
}

export function LocationsManager({
  favorites,
  activeQuery,
  defaultLocation,
  tempUnit,
  onViewLocation,
  onAddLocation,
  onUpdateLocation,
  onDeleteLocation,
  onSetNative,
}: LocationsManagerProps) {
  const [newCity, setNewCity] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newTag, setNewTag] = useState<LocationTag>('Home');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCity, setEditCity] = useState('');
  const [editLabel, setEditLabel] = useState('');
  const [editTag, setEditTag] = useState<LocationTag>('Home');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const city = newCity.trim();
    if (!city) {
      setFeedback('Please enter a city or town name.');
      return;
    }
    const label = newLabel.trim() || city;
    onAddLocation({ query: city, label, tag: newTag });
    onViewLocation(city, label);
    setNewCity('');
    setNewLabel('');
    setFeedback(`Added ${newTag}: ${label}`);
    window.setTimeout(() => setFeedback(null), 2600);
  };

  const startEdit = (loc: SavedLocation) => {
    setEditingId(loc.id);
    setEditCity(loc.query);
    setEditLabel(loc.label);
    setEditTag(loc.tag);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditCity('');
    setEditLabel('');
  };

  const saveEdit = (id: string) => {
    const city = editCity.trim();
    if (!city) return;
    const label = editLabel.trim() || city;
    onUpdateLocation(id, { query: city, label, tag: editTag });
    setEditingId(null);
    setFeedback(`Updated ${editTag}: ${label}`);
    window.setTimeout(() => setFeedback(null), 2400);
  };

  return (
    <div className="space-y-6">
      {/* Add New Place Card */}
      <section className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#14161A] dark:text-[#F3F5F8]">
              Add a New Place
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Save Home, Office, Workspace, or Native locations locally for one-click switching via wttr.in
            </p>
          </div>
          {feedback && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {feedback}
            </span>
          )}
        </div>

        <form onSubmit={handleAdd} className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {LOCATION_TAGS.map((opt) => {
              const Icon = opt.icon;
              const active = newTag === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setNewTag(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#14161A] text-white dark:bg-white dark:text-[#14161A]'
                      : 'bg-slate-100 dark:bg-[#252C3B] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#2E374A]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              placeholder="City / town (e.g. Kurellagudem)"
              aria-label="City or town name"
              className="input input-md bg-slate-50 dark:bg-[#141821] border-slate-200 dark:border-[#2C3445] text-sm text-[#14161A] dark:text-[#F1F3F7]"
            />
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Nickname (e.g. Main Office, Studio)"
              aria-label="Optional nickname"
              className="input input-md bg-slate-50 dark:bg-[#141821] border-slate-200 dark:border-[#2C3445] text-sm text-[#14161A] dark:text-[#F1F3F7]"
            />
            <button
              type="submit"
              className="btn btn-md bg-[#3B5BDB] hover:bg-[#324EC2] text-white border-0 gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Place
            </button>
          </div>
        </form>
      </section>

      {/* Saved Places List with Inline Modify & Delete */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-lg font-semibold text-[#14161A] dark:text-[#F3F5F8]">
            Saved Places ({favorites.length})
          </h2>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Startup default: <strong className="text-[#14161A] dark:text-slate-200">{defaultLocation}</strong>
          </span>
        </div>

        {favorites.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#1C212C] border border-dashed border-slate-200 dark:border-[#2D3546] p-10 text-center">
            <MapPin className="h-7 w-7 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
            <p className="text-sm font-medium text-[#14161A] dark:text-[#E5E9F0]">
              No saved places yet
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Add your Home, Office, or Workspace location above to manage it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {favorites.map((loc) => {
              const Icon = getTagIcon(loc.tag);
              const isNative = loc.tag === 'Native';
              const isActive =
                Boolean(activeQuery) &&
                activeQuery?.toLowerCase() === loc.query.toLowerCase();
              const isEditing = editingId === loc.id;

              return (
                <motion.article
                  key={loc.id}
                  layout
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className={`rounded-2xl bg-white dark:bg-[#1C212C] border p-5 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-4 ${
                    isActive
                      ? 'border-[#3B5BDB]/45 dark:border-[#6082F7]/50'
                      : 'border-transparent dark:border-[#262D3B]'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                          Modify place
                        </span>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                          aria-label="Cancel edit"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {LOCATION_TAGS.map((opt) => {
                          const TIcon = opt.icon;
                          const selected = editTag === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setEditTag(opt.value)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                                selected
                                  ? 'bg-[#14161A] text-white dark:bg-white dark:text-[#14161A]'
                                  : 'bg-slate-100 dark:bg-[#252C3B] text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <TIcon className="h-3 w-3" />
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      <input
                        type="text"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        placeholder="City / town name"
                        aria-label="Edit city name"
                        className="input input-sm w-full bg-slate-50 dark:bg-[#141821] border-slate-200 dark:border-[#2C3445] text-[#14161A] dark:text-[#F1F3F7]"
                      />
                      <input
                        type="text"
                        value={editLabel}
                        onChange={(e) => setEditLabel(e.target.value)}
                        placeholder="Display nickname"
                        aria-label="Edit nickname"
                        className="input input-sm w-full bg-slate-50 dark:bg-[#141821] border-slate-200 dark:border-[#2C3445] text-[#14161A] dark:text-[#F1F3F7]"
                      />

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="btn btn-xs btn-ghost text-slate-500"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(loc.id)}
                          className="btn btn-xs bg-[#3B5BDB] hover:bg-[#324EC2] text-white border-0 gap-1"
                        >
                          <Check className="h-3 w-3" />
                          Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                              isNative
                                ? 'bg-amber-400/20 text-amber-600 dark:text-amber-300'
                                : 'bg-slate-100 dark:bg-[#252C3B] text-[#3B5BDB] dark:text-[#7E9BFF]'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                              {loc.tag}
                              {isActive ? ' · Active' : ''}
                            </p>
                            <h3 className="font-display text-base font-semibold text-[#14161A] dark:text-[#F3F5F8] truncate">
                              {loc.label}
                            </h3>
                            <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 truncate mt-0.5">
                              wttr.in/{loc.query.toLowerCase()}
                            </p>
                          </div>
                        </div>

                        {typeof loc.lastTempC === 'number' && (
                          <span className="font-display text-2xl font-medium tabular-nums text-[#14161A] dark:text-[#F5F7FA] shrink-0">
                            {formatTemp(loc.lastTempC, tempUnit, true)}
                          </span>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-[#262D3B] flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onViewLocation(loc.query, loc.label)}
                          className="btn btn-xs bg-[#14161A] dark:bg-white text-white dark:text-[#14161A] border-0 hover:opacity-90"
                        >
                          View Weather
                        </button>

                        <div className="flex items-center gap-1.5">
                          {!isNative && (
                            <button
                              type="button"
                              onClick={() => onSetNative(loc.query, loc.label)}
                              className="btn btn-xs btn-ghost text-slate-500 dark:text-slate-400 hover:text-amber-600 gap-1"
                              title="Set as Native startup location"
                            >
                              <Star className="h-3.5 w-3.5" />
                              Native
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => startEdit(loc)}
                            className="btn btn-xs btn-ghost text-slate-600 dark:text-slate-300 hover:text-[#3B5BDB] gap-1"
                            aria-label={`Modify ${loc.label}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Modify
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLocation(loc.id)}
                            className="btn btn-xs btn-ghost text-slate-500 dark:text-slate-400 hover:text-rose-600 gap-1"
                            aria-label={`Delete ${loc.label}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
