import { useCallback, useEffect, useState } from 'react';
import type { LocationTag, SavedLocation, UserPreferences } from '../types/weather';

const STORAGE_KEY = 'skylight_weather_prefs_v1';

const DEFAULT_FAVORITES: SavedLocation[] = [
  {
    id: 'default-native',
    query: 'kurellagudem',
    label: 'Kurellagudem',
    tag: 'Native',
    region: 'Andhra Pradesh',
    country: 'India',
  },
];

const DEFAULT_PREFS: UserPreferences = {
  theme:
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light',
  tempUnit: 'C',
  speedUnit: 'kmh',
  defaultLocation: 'kurellagudem',
  nativeLocationSet: false,
  favorites: DEFAULT_FAVORITES,
  recentSearches: ['Kurellagudem'],
};

function makeLocationId(query: string, tag: LocationTag): string {
  return `${tag.toLowerCase()}-${query.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

function normalizeFavorites(raw: unknown): SavedLocation[] {
  if (!Array.isArray(raw)) return DEFAULT_FAVORITES;
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object' && item.query))
    .map((item) => {
      const query = String(item.query).trim();
      const label = String(item.label || query).trim();
      const validTags: LocationTag[] = ['Native', 'Home', 'Office', 'Workspace', 'Other'];
      const tag: LocationTag = validTags.includes(item.tag as LocationTag)
        ? (item.tag as LocationTag)
        : 'Home';
      return {
        id: typeof item.id === 'string' && item.id ? item.id : makeLocationId(query, tag),
        query,
        label,
        tag,
        region: item.region ? String(item.region) : undefined,
        country: item.country ? String(item.country) : undefined,
        latitude: typeof item.latitude === 'number' ? item.latitude : undefined,
        longitude: typeof item.longitude === 'number' ? item.longitude : undefined,
        lastTempC: typeof item.lastTempC === 'number' ? item.lastTempC : undefined,
        lastCategory: item.lastCategory as SavedLocation['lastCategory'],
      };
    });
}

function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const favorites = normalizeFavorites(parsed.favorites);
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      tempUnit: parsed.tempUnit === 'F' ? 'F' : 'C',
      speedUnit: parsed.speedUnit === 'mph' ? 'mph' : 'kmh',
      defaultLocation: parsed.defaultLocation?.trim() || DEFAULT_PREFS.defaultLocation,
      nativeLocationSet: Boolean(parsed.nativeLocationSet),
      favorites: favorites.length > 0 ? favorites : DEFAULT_FAVORITES,
      recentSearches: Array.isArray(parsed.recentSearches)
        ? parsed.recentSearches.slice(0, 8)
        : DEFAULT_PREFS.recentSearches,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function usePreferences() {
  const [prefs, setPrefs] = useState<UserPreferences>(loadPreferences);

  // Persist to localStorage & sync both Tailwind `.dark` class and DaisyUI `data-theme`
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-theme', prefs.theme);
  }, [prefs]);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setTempUnit = useCallback((tempUnit: 'C' | 'F') => {
    setPrefs((prev) => ({ ...prev, tempUnit }));
  }, []);

  const setSpeedUnit = useCallback((speedUnit: 'kmh' | 'mph') => {
    setPrefs((prev) => ({ ...prev, speedUnit }));
  }, []);

  const saveNativeLocation = useCallback((locationInput: string, displayLabel?: string) => {
    const clean = locationInput.trim();
    if (!clean) return;
    const label = (displayLabel || clean).trim();
    setPrefs((prev) => {
      // Update any existing Native entry or prepend a new one
      const withoutOldNative = prev.favorites.filter(
        (f) => f.tag !== 'Native' && f.query.toLowerCase() !== clean.toLowerCase()
      );
      const nativeEntry: SavedLocation = {
        id: makeLocationId(clean, 'Native'),
        query: clean,
        label,
        tag: 'Native',
      };
      return {
        ...prev,
        defaultLocation: clean,
        nativeLocationSet: true,
        favorites: [nativeEntry, ...withoutOldNative].slice(0, 12),
      };
    });
  }, []);

  const addSavedLocation = useCallback(
    (loc: Omit<SavedLocation, 'id'>) => {
      const cleanQuery = loc.query.trim();
      if (!cleanQuery) return;
      const cleanLabel = loc.label.trim() || cleanQuery;
      const id = makeLocationId(cleanQuery, loc.tag);
      setPrefs((prev) => {
        const filtered = prev.favorites.filter(
          (f) =>
            !(f.query.toLowerCase() === cleanQuery.toLowerCase() && f.tag === loc.tag) &&
            !(loc.tag === 'Native' && f.tag === 'Native')
        );
        const nextEntry: SavedLocation = {
          ...loc,
          id,
          query: cleanQuery,
          label: cleanLabel,
        };
        const nextDefault = loc.tag === 'Native' ? cleanQuery : prev.defaultLocation;
        const nextNativeSet = loc.tag === 'Native' ? true : prev.nativeLocationSet;
        return {
          ...prev,
          defaultLocation: nextDefault,
          nativeLocationSet: nextNativeSet,
          favorites: [nextEntry, ...filtered].slice(0, 12),
        };
      });
    },
    []
  );

  const toggleFavorite = useCallback((loc: Omit<SavedLocation, 'id'>) => {
    setPrefs((prev) => {
      const exists = prev.favorites.some(
        (f) => f.query.toLowerCase() === loc.query.toLowerCase()
      );
      const favorites = exists
        ? prev.favorites.filter((f) => f.query.toLowerCase() !== loc.query.toLowerCase())
        : [
            {
              ...loc,
              id: makeLocationId(loc.query, loc.tag),
            },
            ...prev.favorites,
          ].slice(0, 12);
      return { ...prev, favorites };
    });
  }, []);

  const removeFavorite = useCallback((idOrQuery: string) => {
    setPrefs((prev) => ({
      ...prev,
      favorites: prev.favorites.filter(
        (f) => f.id !== idOrQuery && f.query.toLowerCase() !== idOrQuery.toLowerCase()
      ),
    }));
  }, []);

  const addRecentSearch = useCallback((query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setPrefs((prev) => {
      const next = [
        clean,
        ...prev.recentSearches.filter((q) => q.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 6);
      return { ...prev, recentSearches: next };
    });
  }, []);

  const updateFavoriteSnapshot = useCallback(
    (query: string, tempC: number, category: SavedLocation['lastCategory']) => {
      setPrefs((prev) => {
        let changed = false;
        const favorites = prev.favorites.map((f) => {
          if (
            f.query.toLowerCase() === query.toLowerCase() ||
            f.label.toLowerCase() === query.toLowerCase()
          ) {
            if (f.lastTempC !== tempC || f.lastCategory !== category) {
              changed = true;
              return { ...f, lastTempC: tempC, lastCategory: category };
            }
          }
          return f;
        });
        return changed ? { ...prev, favorites } : prev;
      });
    },
    []
  );

  const updateSavedLocation = useCallback(
    (id: string, updates: { query: string; label: string; tag: LocationTag }) => {
      const cleanQuery = updates.query.trim();
      if (!cleanQuery) return;
      const cleanLabel = updates.label.trim() || cleanQuery;
      setPrefs((prev) => {
        const nextFavorites = prev.favorites.map((f) => {
          if (f.id === id) {
            return {
              ...f,
              query: cleanQuery,
              label: cleanLabel,
              tag: updates.tag,
            };
          }
          // Demote any previous Native entry if user reassigns Native tag
          if (updates.tag === 'Native' && f.tag === 'Native') {
            return { ...f, tag: 'Home' as LocationTag };
          }
          return f;
        });
        return {
          ...prev,
          defaultLocation: updates.tag === 'Native' ? cleanQuery : prev.defaultLocation,
          nativeLocationSet: updates.tag === 'Native' ? true : prev.nativeLocationSet,
          favorites: nextFavorites,
        };
      });
    },
    []
  );

  const resetPreferences = useCallback(() => {
    setPrefs(DEFAULT_PREFS);
  }, []);

  return {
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
  };
}
