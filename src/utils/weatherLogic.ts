import type {
  AdvisoryRating,
  AirQualityData,
  LifestyleAdvisory,
  NormalizedDay,
  WeatherCategory,
} from '../types/weather';

export const WEATHER_BANNERS: Record<'clear' | 'haze' | 'rain' | 'night', string> = {
  clear: '/src/assets/images/weather_clear_day_1797916579258.jpg',
  haze: '/src/assets/images/weather_haze_cloudy_1797916578318.jpg',
  rain: '/src/assets/images/weather_rain_mood_1797916579730.jpg',
  night: '/src/assets/images/weather_night_sky_1797916580301.jpg',
};

export function mapWttrCodeToCategory(code: number, desc = ''): WeatherCategory {
  const lower = desc.toLowerCase();
  if (lower.includes('thunder') || lower.includes('storm') || [200, 386, 389, 392, 395].includes(code)) {
    return 'storm';
  }
  if (
    lower.includes('snow') ||
    lower.includes('sleet') ||
    lower.includes('blizzard') ||
    lower.includes('ice') ||
    [179, 182, 185, 227, 230, 317, 320, 323, 326, 329, 332, 335, 338, 350, 362, 365, 368, 371, 374, 377].includes(code)
  ) {
    return 'snow';
  }
  if (
    lower.includes('rain') ||
    lower.includes('drizzle') ||
    lower.includes('shower') ||
    [176, 263, 266, 281, 284, 293, 296, 299, 302, 305, 308, 311, 314, 353, 356, 359].includes(code)
  ) {
    return 'rain';
  }
  if (lower.includes('mist') || lower.includes('fog') || lower.includes('haze') || lower.includes('smoke') || [143, 149, 248, 260].includes(code)) {
    return 'haze';
  }
  if (code === 113 || lower.includes('sunny') || lower.includes('clear')) {
    return 'clear';
  }
  if (code === 116 || lower.includes('partly')) {
    return 'partly-cloudy';
  }
  if (code === 119 || code === 122 || lower.includes('cloud') || lower.includes('overcast')) {
    return 'cloudy';
  }
  return 'partly-cloudy';
}

export function mapWmoCodeToCategory(wmo: number): { category: WeatherCategory; desc: string } {
  if (wmo === 0) return { category: 'clear', desc: 'Clear sky' };
  if (wmo === 1) return { category: 'clear', desc: 'Mainly clear' };
  if (wmo === 2) return { category: 'partly-cloudy', desc: 'Partly cloudy' };
  if (wmo === 3) return { category: 'cloudy', desc: 'Overcast' };
  if (wmo === 45 || wmo === 48) return { category: 'haze', desc: 'Foggy' };
  if ([51, 53, 55, 56, 57].includes(wmo)) return { category: 'rain', desc: 'Light drizzle' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(wmo)) {
    return { category: 'rain', desc: wmo >= 65 || wmo === 82 ? 'Heavy rain' : 'Rain showers' };
  }
  if ([71, 73, 75, 77, 85, 86].includes(wmo)) return { category: 'snow', desc: 'Snowfall' };
  if ([95, 96, 99].includes(wmo)) return { category: 'storm', desc: 'Thunderstorm' };
  return { category: 'partly-cloudy', desc: 'Variable clouds' };
}

export function isCurrentlyNight(): boolean {
  const hour = new Date().getHours();
  return hour >= 19 || hour < 6;
}

export function pickBannerImage(category: WeatherCategory, forceDay = false): string {
  if (!forceDay && isCurrentlyNight() && (category === 'clear' || category === 'partly-cloudy')) {
    return WEATHER_BANNERS.night;
  }
  if (category === 'rain' || category === 'storm' || category === 'snow') {
    return WEATHER_BANNERS.rain;
  }
  if (category === 'haze' || category === 'cloudy') {
    return WEATHER_BANNERS.haze;
  }
  return WEATHER_BANNERS.clear;
}

export function formatTemp(tempC: number, unit: 'C' | 'F', withUnit = false): string {
  const value = unit === 'F' ? Math.round((tempC * 9) / 5 + 32) : Math.round(tempC);
  return withUnit ? `${value}°${unit}` : `${value}°`;
}

export function convertTempNum(tempC: number, unit: 'C' | 'F'): number {
  return unit === 'F' ? Math.round((tempC * 9) / 5 + 32) : Math.round(tempC);
}

export function formatSpeed(kmh: number, unit: 'kmh' | 'mph'): string {
  if (unit === 'mph') {
    return `${(kmh * 0.621371).toFixed(1)} mph`;
  }
  return `${Math.round(kmh * 10) / 10} km/h`;
}

export function formatDistance(km: number, unit: 'kmh' | 'mph'): string {
  if (unit === 'mph') {
    return `${(km * 0.621371).toFixed(1)} mi`;
  }
  return `${Math.round(km * 10) / 10} km`;
}

export function getUvStatus(uv: number): { label: string; tip: string } {
  if (uv <= 2) return { label: 'Low', tip: 'Minimal protection needed' };
  if (uv <= 5) return { label: 'Moderate', tip: 'Sunglasses & SPF 30 advised' };
  if (uv <= 7) return { label: 'High', tip: 'Seek shade around midday' };
  if (uv <= 10) return { label: 'Very High', tip: 'Avoid prolonged peak sun' };
  return { label: 'Extreme', tip: 'Stay shaded between 10 AM – 4 PM' };
}

export function getHumidityStatus(humidity: number): string {
  if (humidity < 30) return 'Dry air';
  if (humidity <= 60) return 'Comfortable';
  if (humidity <= 75) return 'Slightly humid';
  return 'Humid';
}

export function getVisibilityStatus(km: number): string {
  if (km >= 10) return 'Clear sightlines';
  if (km >= 5) return 'Moderate haze';
  if (km >= 2) return 'Reduced visibility';
  return 'Dense mist / fog';
}

export function getAqiCategory(aqi: number): AirQualityData['category'] {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export function parseTimeToMinutes(timeStr: string): number {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 360;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const meridiem = match[3].toUpperCase();
  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export function getDaylightInfo(sunrise: string, sunset: string): {
  durationLabel: string;
  progress: number;
  statusLabel: string;
} {
  const start = parseTimeToMinutes(sunrise);
  const end = parseTimeToMinutes(sunset);
  const total = Math.max(1, end - start);
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const progress = Math.max(0, Math.min(1, (nowMins - start) / total));
  let statusLabel = 'Daylight';
  if (nowMins < start) statusLabel = `Sunrise in ${Math.max(1, Math.round((start - nowMins) / 60))}h`;
  else if (nowMins > end) statusLabel = 'After sunset';
  else {
    const rem = end - nowMins;
    statusLabel = `${Math.floor(rem / 60)}h ${rem % 60}m left`;
  }
  return {
    durationLabel: `${hrs}h ${mins}m`,
    progress,
    statusLabel,
  };
}

export function formatHourLabel(rawTime: string): string {
  const num = parseInt(rawTime, 10);
  const hour = Math.floor(num / 100);
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  if (hour < 12) return `${hour} AM`;
  return `${hour - 12} PM`;
}

export function computeLifestyleAdvisories(
  day: NormalizedDay,
  nextDay: NormalizedDay | undefined,
  airQuality: AirQualityData | null,
  tempUnit: 'C' | 'F'
): LifestyleAdvisory[] {
  const daytimeHours = day.hourly.filter((h) => h.hour24 >= 9 && h.hour24 <= 18);
  const evalHours = daytimeHours.length > 0 ? daytimeHours : day.hourly;

  const avgDayHumidity = evalHours.reduce((s, h) => s + h.humidity, 0) / evalHours.length;
  const avgDayWind = evalHours.reduce((s, h) => s + h.windKmph, 0) / evalHours.length;
  const maxDayRain = Math.max(...evalHours.map((h) => h.chanceOfRain), day.chanceOfRain);
  const avgRad = evalHours.reduce((s, h) => s + h.shortRad, 0) / evalHours.length;
  const hasHaze = day.category === 'haze' || day.weatherDesc.toLowerCase().includes('smok');
  const aqi = airQuality?.usAqi ?? (hasHaze ? 95 : 40);

  // 1. Clothes Drying / Laundry
  let dryScore = 100;
  if (maxDayRain >= 60) dryScore -= 65;
  else if (maxDayRain >= 35) dryScore -= 35;
  else if (maxDayRain >= 20) dryScore -= 15;
  if (avgDayHumidity > 75) dryScore -= 30;
  else if (avgDayHumidity > 62) dryScore -= 15;
  else if (avgDayHumidity < 50) dryScore += 10;
  if (avgDayWind >= 12) dryScore += 12;
  else if (avgDayWind < 6) dryScore -= 10;
  if (day.sunHours >= 7 || avgRad >= 450) dryScore += 10;
  else if (day.sunHours <= 2 && avgRad < 250) dryScore -= 15;
  if (day.category === 'rain' || day.category === 'storm' || day.category === 'snow') dryScore -= 40;
  dryScore = Math.max(0, Math.min(100, dryScore));

  const dryRating =
    dryScore >= 80 ? 'Ideal' : dryScore >= 62 ? 'Good' : dryScore >= 42 ? 'Fair' : dryScore >= 25 ? 'Caution' : 'Avoid';
  const estHours =
    dryScore >= 80 ? '2–3 hrs' : dryScore >= 62 ? '3–5 hrs' : dryScore >= 42 ? '5–7 hrs' : 'Indoor rack';
  const dryDetail =
    dryRating === 'Avoid'
      ? `Rain risk (${maxDayRain}%) and damp air make outdoor drying unreliable. Dry indoors with airflow.`
      : dryRating === 'Caution'
      ? `Cloudy or humid conditions (${Math.round(avgDayHumidity)}%) will slow drying significantly. Keep an eye on showers.`
      : hasHaze
      ? `Dry enough (~${estHours}), though ${day.weatherDesc.toLowerCase()} may leave light dust on fabrics—bring laundry in before dusk.`
      : `Low rain chance (${maxDayRain}%) with ${Math.round(avgDayHumidity)}% daytime humidity gives an estimated ${estHours} outdoor drying time.`;

  // 2. Planting & Gardening
  let plantScore = 82;
  if (day.chanceOfFrost > 30 || day.minTempC <= 2) plantScore -= 45;
  if (day.maxTempC >= 36) plantScore -= 25;
  if (day.chanceOfThunder >= 40 || day.maxGustKmph >= 40) plantScore -= 30;
  if (day.precipMm >= 1 && day.precipMm <= 12) plantScore += 12;
  else if (day.precipMm > 20) plantScore -= 25;
  if (day.avgHumidity >= 45 && day.avgHumidity <= 75) plantScore += 8;
  plantScore = Math.max(0, Math.min(100, plantScore));

  const plantRating =
    plantScore >= 80 ? 'Ideal' : plantScore >= 60 ? 'Good' : plantScore >= 42 ? 'Fair' : 'Caution';
  const plantDetail =
    day.minTempC <= 3
      ? `Cold overnight low (${formatTemp(day.minTempC, tempUnit, true)}) risks tender seedlings. Cover pots or delay transplanting.`
      : day.precipMm >= 2 && day.precipMm <= 15
      ? `Natural rainfall (${day.precipMm.toFixed(1)} mm) helps soil settle—great day for sowing or moving saplings, skip extra watering.`
      : day.maxTempC >= 34
      ? `Warm peak (${formatTemp(day.maxTempC, tempUnit, true)}). Transplant and deep-water in early morning or after sunset to prevent wilting.`
      : `Mild lows (${formatTemp(day.minTempC, tempUnit, true)}) and calm winds favor planting, pruning, and repotting. Water roots directly at dusk or dawn.`;

  // 3. Outdoor Play & Sports
  let playScore = 88;
  if (day.chanceOfThunder >= 30 || day.category === 'storm') playScore -= 65;
  else if (day.chanceOfRain >= 55) playScore -= 40;
  else if (day.chanceOfRain >= 30) playScore -= 18;
  if (day.maxTempC >= 35) playScore -= 25;
  if (day.uvIndex >= 8) playScore -= 15;
  if (aqi >= 151) playScore -= 35;
  else if (aqi >= 101) playScore -= 15;
  if (day.maxWindKmph >= 32) playScore -= 15;
  playScore = Math.max(0, Math.min(100, playScore));

  const playRating =
    playScore >= 80 ? 'Ideal' : playScore >= 62 ? 'Good' : playScore >= 42 ? 'Fair' : playScore >= 25 ? 'Caution' : 'Avoid';
  const playDetail =
    playRating === 'Avoid'
      ? `Storm or heavy rain conditions make open fields unsafe. Shift sports or play indoors.`
      : hasHaze || aqi >= 100
      ? `Pleasant temperatures but smoky haze may affect long cardio sessions. Stick to light play and hydrate well.`
      : day.uvIndex >= 7
      ? `Strong midday UV (index ${day.uvIndex}). Schedule outdoor matches for early morning or late afternoon.`
      : `Comfortable outdoor conditions with manageable rain risk (${day.chanceOfRain}%) and gentle wind.`;

  // 4. Travel & Commuting
  const minVis = Math.min(...day.hourly.map((h) => h.visibilityKm), day.avgVisibilityKm);
  let travelScore = 90;
  if (minVis <= 1.5) travelScore -= 35;
  else if (minVis <= 3.5) travelScore -= 18;
  if (day.chanceOfThunder >= 35) travelScore -= 35;
  if (day.chanceOfRain >= 60) travelScore -= 25;
  else if (day.chanceOfRain >= 35) travelScore -= 12;
  if (day.maxGustKmph >= 45) travelScore -= 25;
  if (day.category === 'snow') travelScore -= 40;
  travelScore = Math.max(0, Math.min(100, travelScore));

  const travelRating =
    travelScore >= 80 ? 'Ideal' : travelScore >= 62 ? 'Good' : travelScore >= 42 ? 'Fair' : 'Caution';
  const travelDetail =
    minVis <= 3.5
      ? `Visibility dips to ${minVis.toFixed(0)} km during early morning or late night haze/mist. Use low beams before 7:30 AM.`
      : day.chanceOfRain >= 45
      ? `Expect wet roads and slower traffic (${day.chanceOfRain}% rain chance). Carry rain gear and allow extra transit buffer.`
      : `Smooth visibility and steady winds (${Math.round(day.maxWindKmph)} km/h max) support safe road and highway travel.`;

  // 5. Running / Morning Walk (scan hourly for best window)
  const walkCandidates = day.hourly.filter((h) => h.hour24 >= 5 && h.hour24 <= 21);
  const scoredWalk = (walkCandidates.length > 0 ? walkCandidates : day.hourly).map((h) => {
    const tempPenalty = Math.abs(h.tempC - 21) * 2.5;
    const rainPenalty = h.chanceOfRain * 1.1;
    const uvPenalty = h.uvIndex > 5 ? (h.uvIndex - 5) * 6 : 0;
    const humPenalty = h.humidity > 80 ? 8 : 0;
    return { h, score: 100 - tempPenalty - rainPenalty - uvPenalty - humPenalty };
  });
  scoredWalk.sort((a, b) => b.score - a.score);
  const bestWalkHour = scoredWalk[0]?.h;
  const walkRating: AdvisoryRating =
    (scoredWalk[0]?.score ?? 70) >= 72
      ? 'Ideal'
      : (scoredWalk[0]?.score ?? 70) >= 55
      ? 'Good'
      : (scoredWalk[0]?.score ?? 70) >= 38
      ? 'Fair'
      : 'Caution';

  // 6. Car Wash (considers tomorrow's rain too!)
  const nextRain = nextDay?.chanceOfRain ?? day.chanceOfRain;
  const washRisk = Math.max(day.chanceOfRain, nextRain);
  const washRating: AdvisoryRating =
    washRisk >= 55 ? 'Avoid' : washRisk >= 35 ? 'Caution' : hasHaze ? 'Fair' : washRisk <= 18 ? 'Ideal' : 'Good';
  const washDetail =
    washRisk >= 50
      ? `High rain risk (${washRisk}%) today or tomorrow will quickly undo a fresh wash.`
      : hasHaze
      ? `Low rain chance, but surface haze can settle quickly—a quick rinse or covered parking works best.`
      : `Dry skies look likely through tomorrow (${nextRain}% rain chance)—good timing for an exterior wash.`;

  // 7. Home Ventilation (Open Windows)
  const ventRating: AdvisoryRating =
    hasHaze || aqi >= 110
      ? 'Caution'
      : day.chanceOfRain >= 65 || day.avgHumidity >= 85
      ? 'Fair'
      : day.maxTempC <= 31 && day.minTempC >= 15
      ? 'Ideal'
      : 'Good';
  const ventDetail =
    hasHaze || aqi >= 110
      ? `Keep windows cracked selectively during breezy midday hours; avoid wide-open ventilation during early haze.`
      : day.avgHumidity >= 80
      ? `High humidity (${day.avgHumidity}%) brings damp indoor air. Cross-ventilate briefly in the warmer afternoon.`
      : `Mild temperatures and manageable humidity make natural cross-ventilation refreshing today.`;

  // 8. Stargazing & Moon Watch
  const nightHours = day.hourly.filter((h) => h.hour24 >= 20 || h.hour24 <= 3);
  const nightCloud =
    nightHours.length > 0
      ? Math.round(nightHours.reduce((s, h) => s + h.cloudCover, 0) / nightHours.length)
      : day.avgCloudCover;
  const starRating: AdvisoryRating =
    nightCloud <= 25 ? 'Ideal' : nightCloud <= 50 ? 'Good' : nightCloud <= 75 ? 'Fair' : 'Avoid';
  const starDetail = `${day.moonPhase} (${day.moonIllumination}% illuminated) with ~${nightCloud}% night cloud cover. ${
    nightCloud <= 35 ? 'Crisp lunar viewing expected.' : 'Clouds may partially obscure stars and moon.'
  }`;

  return [
    {
      id: 'laundry',
      title: 'Clothes Drying',
      rating: dryRating,
      headline: dryRating === 'Avoid' || dryRating === 'Caution' ? 'Best dried indoors' : `Est. ${estHours} outdoors`,
      detail: dryDetail,
      bestWindow: dryRating === 'Avoid' ? 'Indoor fan dry' : '10:30 AM – 4:00 PM',
      metrics: `Humidity ${Math.round(avgDayHumidity)}% · Rain ${maxDayRain}%`,
    },
    {
      id: 'planting',
      title: 'Planting & Garden',
      rating: plantRating,
      headline: day.precipMm >= 2 ? 'Rainfall assists soil' : 'Good watering rhythm',
      detail: plantDetail,
      bestWindow: '6:30 AM – 8:30 AM',
      metrics: `Low ${formatTemp(day.minTempC, tempUnit)} · High ${formatTemp(day.maxTempC, tempUnit)}`,
    },
    {
      id: 'play',
      title: 'Outdoor Play',
      rating: playRating,
      headline: playRating === 'Ideal' || playRating === 'Good' ? 'Ready for outdoor play' : 'Plan shorter sessions',
      detail: playDetail,
      bestWindow: day.uvIndex >= 6 ? '6:30 AM – 9:00 AM / 4:30 PM+' : '9:00 AM – 5:00 PM',
      metrics: `UV ${day.uvIndex} · Rain ${day.chanceOfRain}%`,
    },
    {
      id: 'travel',
      title: 'Travel & Commute',
      rating: travelRating,
      headline: minVis <= 3.5 ? 'Watch morning mist' : 'Steady road conditions',
      detail: travelDetail,
      bestWindow: minVis <= 3.5 ? 'After 8:00 AM' : 'All day',
      metrics: `Min vis ${minVis.toFixed(0)} km · Gusts ${Math.round(day.maxGustKmph)} km/h`,
    },
    {
      id: 'exercise',
      title: 'Walk & Jogging',
      rating: walkRating,
      headline: bestWalkHour ? `Peak comfort ~${bestWalkHour.timeLabel}` : 'Early morning best',
      detail: bestWalkHour
        ? `At ${bestWalkHour.timeLabel}, expect ${formatTemp(bestWalkHour.tempC, tempUnit, true)}, ${bestWalkHour.humidity}% humidity, and ${bestWalkHour.chanceOfRain}% rain risk.`
        : 'Cooler morning air offers the smoothest outdoor pace.',
      bestWindow: bestWalkHour ? `Around ${bestWalkHour.timeLabel}` : '6:00 AM – 8:00 AM',
      metrics: `Temp ${formatTemp(day.minTempC, tempUnit)}–${formatTemp(day.maxTempC, tempUnit)}`,
    },
    {
      id: 'ventilation',
      title: 'Home Ventilation',
      rating: ventRating,
      headline: hasHaze ? 'Filter morning air' : 'Fresh breeze welcome',
      detail: ventDetail,
      bestWindow: hasHaze ? '12:00 PM – 4:00 PM' : '7:00 AM – 10:00 AM',
      metrics: `Cloud ${day.avgCloudCover}% · Humidity ${day.avgHumidity}%`,
    },
    {
      id: 'carwash',
      title: 'Car Wash',
      rating: washRating,
      headline: washRisk >= 45 ? 'Hold off for now' : 'Safe to shine',
      detail: washDetail,
      bestWindow: 'Morning shade',
      metrics: `Tomorrow rain ${nextRain}%`,
    },
    {
      id: 'stargazing',
      title: 'Sky & Moon Watch',
      rating: starRating,
      headline: day.moonPhase,
      detail: starDetail,
      bestWindow: day.moonrise ? `Moonrise ${day.moonrise}` : 'After 8:00 PM',
      metrics: `${day.moonIllumination}% lit · ${nightCloud}% cloud`,
    },
  ];
}

export function getClothingTip(
  tempC: number,
  feelsLikeC: number,
  uvIndex: number,
  rainChance: number,
  hasHaze: boolean
): string {
  const parts: string[] = [];
  if (feelsLikeC >= 31) parts.push('Breathable cotton or linen');
  else if (feelsLikeC >= 24) parts.push('Light airy layers');
  else if (feelsLikeC >= 16) parts.push('Light shirt with an evening layer');
  else if (feelsLikeC >= 8) parts.push('Warm sweater or light jacket');
  else parts.push('Insulated coat and scarf');

  if (uvIndex >= 6) parts.push('UV sunglasses and cap');
  if (rainChance >= 35) parts.push('compact umbrella');
  if (hasHaze) parts.push('light mask outdoors if sensitive');
  else if (tempC <= 14) parts.push('closed footwear');

  return parts.join(', ') + '.';
}

export function exportForecastCsv(days: NormalizedDay[], locationName: string): void {
  const headers = [
    'Date',
    'Day',
    'Source',
    'Min Temp (C)',
    'Max Temp (C)',
    'Avg Temp (C)',
    'Condition',
    'Rain Chance (%)',
    'Humidity (%)',
    'Max Wind (km/h)',
    'UV Index',
    'Sun Hours',
    'Sunrise',
    'Sunset',
    'Moon Phase',
  ];
  const rows = days.map((d) => [
    d.date,
    d.dayFull,
    d.source,
    d.minTempC,
    d.maxTempC,
    d.avgTempC,
    `"${d.weatherDesc.replace(/"/g, '""')}"`,
    d.chanceOfRain,
    d.avgHumidity,
    d.maxWindKmph,
    d.uvIndex,
    d.sunHours,
    `"${d.sunrise}"`,
    `"${d.sunset}"`,
    `"${d.moonPhase}"`,
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${locationName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-forecast.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportRawJson(data: unknown, locationName: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${locationName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-wttr.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
