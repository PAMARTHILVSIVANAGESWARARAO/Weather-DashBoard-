import type {
  AirQualityData,
  GeocodingResult,
  NormalizedDay,
  NormalizedHour,
  WeatherBundle,
  WttrResponse,
} from '../types/weather';
import {
  formatHourLabel,
  getAqiCategory,
  mapWmoCodeToCategory,
  mapWttrCodeToCategory,
} from '../utils/weatherLogic';

const CACHE_PREFIX = 'skylight_cache_v1_';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

async function fetchWithTimeout(url: string, timeoutMs = 9000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    window.clearTimeout(timer);
  }
}

function getDayMeta(dateStr: string): { dayShort: string; dayFull: string; dateLabel: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return {
    dayShort: dt.toLocaleDateString('en-US', { weekday: 'short' }),
    dayFull: dt.toLocaleDateString('en-US', { weekday: 'long' }),
    dateLabel: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  };
}

function formatIsoClock(isoStr: string): string {
  const timePart = isoStr.split('T')[1];
  if (!timePart) return '—';
  const [hh, mm] = timePart.split(':').map(Number);
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${String(mm || 0).padStart(2, '0')} ${period}`;
}

function readCache(query: string): WeatherBundle | null {
  try {
    const key = CACHE_PREFIX + query.trim().toLowerCase();
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherBundle;
    if (!parsed || !parsed.days?.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(query: string, bundle: WeatherBundle): void {
  try {
    const key = CACHE_PREFIX + query.trim().toLowerCase();
    localStorage.setItem(key, JSON.stringify({ ...bundle, fromCache: false }));
  } catch {
    // ignore quota errors
  }
}

function normalizeWttrDays(raw: WttrResponse): NormalizedDay[] {
  return (raw.weather || []).map((day) => {
    const meta = getDayMeta(day.date);
    const astro = day.astronomy?.[0];
    const hourly: NormalizedHour[] = (day.hourly || []).map((h) => {
      const desc = h.weatherDesc?.[0]?.value?.trim() || 'Clear';
      const code = parseInt(h.weatherCode, 10) || 116;
      const hour24 = Math.floor(parseInt(h.time, 10) / 100);
      return {
        timeLabel: formatHourLabel(h.time),
        hour24,
        tempC: Number(h.tempC) || 0,
        feelsLikeC: Number(h.FeelsLikeC) || 0,
        dewPointC: Number(h.DewPointC) || 0,
        humidity: Number(h.humidity) || 0,
        windKmph: Number(h.windspeedKmph) || 0,
        windGustKmph: Number(h.WindGustKmph) || 0,
        windDir16: h.winddir16Point || 'N',
        windDirDeg: Number(h.winddirDegree) || 0,
        chanceOfRain: Number(h.chanceofrain) || 0,
        chanceOfThunder: Number(h.chanceofthunder) || 0,
        chanceOfFog: Number(h.chanceoffog) || 0,
        chanceOfFrost: Number(h.chanceoffrost) || 0,
        chanceOfSunshine: Number(h.chanceofsunshine) || 0,
        cloudCover: Number(h.cloudcover) || 0,
        uvIndex: Number(h.uvIndex) || 0,
        visibilityKm: Number(h.visibility) || 10,
        pressureHpa: Number(h.pressure) || 1013,
        precipMm: Number(h.precipMM) || 0,
        shortRad: Number(h.shortRad) || 0,
        weatherDesc: desc,
        weatherCode: code,
        category: mapWttrCodeToCategory(code, desc),
      };
    });

    const midday = hourly.find((h) => h.hour24 === 12) || hourly[Math.floor(hourly.length / 2)] || hourly[0];
    const avgHumidity = hourly.length
      ? Math.round(hourly.reduce((s, h) => s + h.humidity, 0) / hourly.length)
      : 60;
    const avgVisibilityKm = hourly.length
      ? Math.round((hourly.reduce((s, h) => s + h.visibilityKm, 0) / hourly.length) * 10) / 10
      : 10;
    const avgPressureHpa = hourly.length
      ? Math.round(hourly.reduce((s, h) => s + h.pressureHpa, 0) / hourly.length)
      : 1013;
    const avgCloudCover = hourly.length
      ? Math.round(hourly.reduce((s, h) => s + h.cloudCover, 0) / hourly.length)
      : 40;
    const precipMm = Math.round(hourly.reduce((s, h) => s + h.precipMm, 0) * 10) / 10;
    const maxRain = hourly.length ? Math.max(...hourly.map((h) => h.chanceOfRain)) : 0;
    const maxThunder = hourly.length ? Math.max(...hourly.map((h) => h.chanceOfThunder)) : 0;
    const maxFog = hourly.length ? Math.max(...hourly.map((h) => h.chanceOfFog)) : 0;
    const maxFrost = hourly.length ? Math.max(...hourly.map((h) => h.chanceOfFrost)) : 0;
    const maxWind = hourly.length ? Math.max(...hourly.map((h) => h.windKmph)) : 0;
    const maxGust = hourly.length ? Math.max(...hourly.map((h) => h.windGustKmph)) : 0;

    return {
      date: day.date,
      dayShort: meta.dayShort,
      dayFull: meta.dayFull,
      dateLabel: meta.dateLabel,
      source: 'wttr.in' as const,
      maxTempC: Number(day.maxtempC) || 0,
      minTempC: Number(day.mintempC) || 0,
      avgTempC: Number(day.avgtempC) || 0,
      uvIndex: Number(day.uvIndex) || 0,
      sunHours: Number(day.sunHour) || 0,
      chanceOfRain: maxRain,
      chanceOfThunder: maxThunder,
      chanceOfFog: maxFog,
      chanceOfFrost: maxFrost,
      avgHumidity,
      maxWindKmph: maxWind,
      maxGustKmph: maxGust,
      windDir16: midday?.windDir16 || 'N',
      windDirDeg: midday?.windDirDeg || 0,
      avgVisibilityKm,
      avgPressureHpa,
      avgCloudCover,
      precipMm,
      weatherDesc: midday?.weatherDesc || 'Partly cloudy',
      weatherCode: midday?.weatherCode || 116,
      category: midday?.category || 'partly-cloudy',
      sunrise: astro?.sunrise || '06:30 AM',
      sunset: astro?.sunset || '06:00 PM',
      moonrise: astro?.moonrise || '—',
      moonset: astro?.moonset || '—',
      moonPhase: astro?.moon_phase || 'Waxing',
      moonIllumination: Number(astro?.moon_illumination) || 50,
      hourly,
    };
  });
}

async function fetchOpenMeteoExtension(
  lat: number,
  lon: number,
  existingDates: Set<string>,
  fallbackMoonPhase: string,
  fallbackMoonIllum: number
): Promise<NormalizedDay[]> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,uv_index_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset,sunshine_duration` +
    `&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,uv_index` +
    `&timezone=auto&forecast_days=7`;

  const res = await fetchWithTimeout(url, 8000);
  if (!res.ok) return [];
  const data = await res.json();
  const dates: string[] = data?.daily?.time || [];
  const extraDays: NormalizedDay[] = [];

  for (let i = 0; i < dates.length; i++) {
    const date = dates[i];
    if (existingDates.has(date)) continue;
    const meta = getDayMeta(date);
    const wmo = Number(data.daily.weather_code?.[i] ?? 2);
    const mapped = mapWmoCodeToCategory(wmo);

    // Sample 3-hourly slices from Open-Meteo hourly array
    const hourly: NormalizedHour[] = [];
    const hTimes: string[] = data?.hourly?.time || [];
    for (let hIdx = 0; hIdx < hTimes.length; hIdx++) {
      if (!hTimes[hIdx].startsWith(date)) continue;
      const hour24 = Number(hTimes[hIdx].slice(11, 13));
      if (hour24 % 3 !== 0) continue;
      const hWmo = Number(data.hourly.weather_code?.[hIdx] ?? wmo);
      const hMap = mapWmoCodeToCategory(hWmo);
      const period = hour24 >= 12 ? 'PM' : 'AM';
      const h12 = hour24 % 12 || 12;
      hourly.push({
        timeLabel: `${h12} ${period}`,
        hour24,
        tempC: Math.round(Number(data.hourly.temperature_2m?.[hIdx] ?? 22)),
        feelsLikeC: Math.round(Number(data.hourly.apparent_temperature?.[hIdx] ?? 22)),
        dewPointC: Math.round(Number(data.hourly.temperature_2m?.[hIdx] ?? 22) - 5),
        humidity: Math.round(Number(data.hourly.relative_humidity_2m?.[hIdx] ?? 60)),
        windKmph: Math.round(Number(data.hourly.wind_speed_10m?.[hIdx] ?? 8)),
        windGustKmph: Math.round(Number(data.hourly.wind_speed_10m?.[hIdx] ?? 8) * 1.4),
        windDir16: '—',
        windDirDeg: Math.round(Number(data.hourly.wind_direction_10m?.[hIdx] ?? 0)),
        chanceOfRain: Math.round(Number(data.hourly.precipitation_probability?.[hIdx] ?? 0)),
        chanceOfThunder: hMap.category === 'storm' ? 60 : 0,
        chanceOfFog: hMap.category === 'haze' ? 40 : 0,
        chanceOfFrost: Number(data.hourly.temperature_2m?.[hIdx] ?? 15) <= 2 ? 35 : 0,
        chanceOfSunshine: Math.max(0, 100 - Math.round(Number(data.hourly.cloud_cover?.[hIdx] ?? 30))),
        cloudCover: Math.round(Number(data.hourly.cloud_cover?.[hIdx] ?? 30)),
        uvIndex: Math.round(Number(data.hourly.uv_index?.[hIdx] ?? 0)),
        visibilityKm: Math.round(((Number(data.hourly.visibility?.[hIdx] ?? 10000)) / 1000) * 10) / 10,
        pressureHpa: 1013,
        precipMm: Math.round(Number(data.hourly.precipitation?.[hIdx] ?? 0) * 10) / 10,
        shortRad: Math.round(Math.max(0, Math.sin(((hour24 - 6) / 12) * Math.PI) * 680)),
        weatherDesc: hMap.desc,
        weatherCode: hWmo,
        category: hMap.category,
      });
    }

    const avgHum = hourly.length ? Math.round(hourly.reduce((s, h) => s + h.humidity, 0) / hourly.length) : 60;
    const avgCloud = hourly.length ? Math.round(hourly.reduce((s, h) => s + h.cloudCover, 0) / hourly.length) : 35;
    const avgVis = hourly.length
      ? Math.round((hourly.reduce((s, h) => s + h.visibilityKm, 0) / hourly.length) * 10) / 10
      : 10;
    const maxTempC = Math.round(Number(data.daily.temperature_2m_max?.[i] ?? 26));
    const minTempC = Math.round(Number(data.daily.temperature_2m_min?.[i] ?? 18));

    extraDays.push({
      date,
      dayShort: meta.dayShort,
      dayFull: meta.dayFull,
      dateLabel: meta.dateLabel,
      source: 'open-meteo',
      maxTempC,
      minTempC,
      avgTempC: Math.round((maxTempC + minTempC) / 2),
      uvIndex: Math.round(Number(data.daily.uv_index_max?.[i] ?? 5)),
      sunHours: Math.round((Number(data.daily.sunshine_duration?.[i] ?? 21600) / 3600) * 10) / 10,
      chanceOfRain: Math.round(Number(data.daily.precipitation_probability_max?.[i] ?? 0)),
      chanceOfThunder: mapped.category === 'storm' ? 60 : 0,
      chanceOfFog: mapped.category === 'haze' ? 40 : 0,
      chanceOfFrost: minTempC <= 2 ? 35 : 0,
      avgHumidity: avgHum,
      maxWindKmph: Math.round(Number(data.daily.wind_speed_10m_max?.[i] ?? 10)),
      maxGustKmph: Math.round(Number(data.daily.wind_gusts_10m_max?.[i] ?? 16)),
      windDir16: 'Var',
      windDirDeg: 0,
      avgVisibilityKm: avgVis,
      avgPressureHpa: 1013,
      avgCloudCover: avgCloud,
      precipMm: Math.round(Number(data.daily.precipitation_sum?.[i] ?? 0) * 10) / 10,
      weatherDesc: mapped.desc,
      weatherCode: wmo,
      category: mapped.category,
      sunrise: data.daily.sunrise?.[i] ? formatIsoClock(data.daily.sunrise[i]) : '06:30 AM',
      sunset: data.daily.sunset?.[i] ? formatIsoClock(data.daily.sunset[i]) : '05:45 PM',
      moonrise: '—',
      moonset: '—',
      moonPhase: fallbackMoonPhase,
      moonIllumination: fallbackMoonIllum,
      hourly,
    });
  }
  return extraDays;
}

async function fetchAirQuality(lat: number, lon: number): Promise<AirQualityData | null> {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm10,pm2_5,ozone`;
    const res = await fetchWithTimeout(url, 6500);
    if (!res.ok) return null;
    const json = await res.json();
    const cur = json?.current;
    if (!cur || typeof cur.us_aqi !== 'number') return null;
    const usAqi = Math.round(cur.us_aqi);
    return {
      usAqi,
      pm25: Math.round((cur.pm2_5 ?? 0) * 10) / 10,
      pm10: Math.round((cur.pm10 ?? 0) * 10) / 10,
      ozone: Math.round(cur.ozone ?? 0),
      category: getAqiCategory(usAqi),
      source: 'open-meteo',
    };
  } catch {
    return null;
  }
}

export async function fetchWeatherBundle(
  queryInput: string,
  options?: { forceRefresh?: boolean; displayOverride?: string }
): Promise<WeatherBundle> {
  const cleanQuery = queryInput.trim() || 'kurellagudem';

  if (!options?.forceRefresh) {
    const cached = readCache(cleanQuery);
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      return {
        ...cached,
        locationName: options?.displayOverride || cached.locationName,
        fromCache: true,
      };
    }
  }

  try {
    const encoded = encodeURIComponent(cleanQuery);
    const res = await fetchWithTimeout(`https://wttr.in/${encoded}?format=j1`, 10000);
    if (!res.ok) {
      throw new Error(`wttr.in responded with status ${res.status}`);
    }
    const raw: WttrResponse = await res.json();
    const cur = raw?.current_condition?.[0];
    const area = raw?.nearest_area?.[0];
    if (!cur || !raw.weather?.length) {
      throw new Error('Incomplete weather payload received.');
    }

    const lat = Number(area?.latitude ?? 16.817);
    const lon = Number(area?.longitude ?? 81.267);
    const areaName = area?.areaName?.[0]?.value?.trim() || cleanQuery;
    const region = area?.region?.[0]?.value?.trim() || '';
    const country = area?.country?.[0]?.value?.trim() || '';

    const wttrDays = normalizeWttrDays(raw);
    const existingDates = new Set(wttrDays.map((d) => d.date));
    const baseMoon = wttrDays[wttrDays.length - 1];

    // Fetch days 4-7 and real US AQI in parallel so the dashboard shows a full real 7-day forecast
    const [extraDays, airQuality] = await Promise.all([
      fetchOpenMeteoExtension(
        lat,
        lon,
        existingDates,
        baseMoon?.moonPhase || 'Waxing',
        baseMoon?.moonIllumination || 50
      ).catch(() => []),
      fetchAirQuality(lat, lon),
    ]);

    const days = [...wttrDays, ...extraDays].slice(0, 7);
    const desc = cur.weatherDesc?.[0]?.value?.trim() || 'Clear';
    const code = Number(cur.weatherCode) || 116;

    // Pick closest current hour rain chance from today's hourly forecast
    const nowHour = new Date().getHours();
    const todayHours = wttrDays[0]?.hourly || [];
    const closestHour = todayHours.reduce(
      (best, h) =>
        Math.abs(h.hour24 - nowHour) < Math.abs((best?.hour24 ?? 99) - nowHour) ? h : best,
      todayHours[0]
    );

    const displayName =
      options?.displayOverride ||
      (/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(cleanQuery) ? areaName : areaName);

    const bundle: WeatherBundle = {
      query: cleanQuery,
      locationName: displayName,
      region,
      country,
      latitude: lat,
      longitude: lon,
      fetchedAt: Date.now(),
      observationTime: cur.observation_time || '',
      fromCache: false,
      current: {
        tempC: Number(cur.temp_C) || 0,
        feelsLikeC: Number(cur.FeelsLikeC) || 0,
        humidity: Number(cur.humidity) || 0,
        windKmph: Number(cur.windspeedKmph) || 0,
        windDir16: cur.winddir16Point || 'N',
        windDirDeg: Number(cur.winddirDegree) || 0,
        uvIndex: Number(cur.uvIndex) || 0,
        visibilityKm: Number(cur.visibility) || 10,
        pressureHpa: Number(cur.pressure) || 1013,
        cloudCover: Number(cur.cloudcover) || 0,
        precipMm: Number(cur.precipMM) || 0,
        chanceOfRain: closestHour?.chanceOfRain ?? wttrDays[0]?.chanceOfRain ?? 0,
        weatherDesc: desc,
        weatherCode: code,
        category: mapWttrCodeToCategory(code, desc),
      },
      days,
      airQuality,
      rawWttr: raw,
    };

    writeCache(cleanQuery, bundle);
    return bundle;
  } catch (err) {
    // Graceful fallback to last saved cache if offline/rate-limited
    const stale = readCache(cleanQuery);
    if (stale) {
      return {
        ...stale,
        locationName: options?.displayOverride || stale.locationName,
        fromCache: true,
      };
    }
    throw err instanceof Error ? err : new Error('Unable to fetch weather data right now.');
  }
}

export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  try {
    const res = await fetchWithTimeout(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`,
      5500
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.results || []).map((item: Record<string, unknown>) => ({
      id: Number(item.id),
      name: String(item.name || ''),
      admin1: item.admin1 ? String(item.admin1) : undefined,
      country: item.country ? String(item.country) : undefined,
      latitude: Number(item.latitude),
      longitude: Number(item.longitude),
    }));
  } catch {
    return [];
  }
}
