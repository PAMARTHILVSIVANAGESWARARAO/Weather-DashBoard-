export interface WttrValue {
  value: string;
}

export interface WttrCurrentCondition {
  FeelsLikeC: string;
  FeelsLikeF: string;
  cloudcover: string;
  humidity: string;
  observation_time: string;
  precipInches: string;
  precipMM: string;
  pressure: string;
  pressureInches: string;
  temp_C: string;
  temp_F: string;
  uvIndex: string;
  visibility: string;
  visibilityMiles: string;
  weatherCode: string;
  weatherDesc: WttrValue[];
  weatherIconUrl?: WttrValue[];
  winddir16Point: string;
  winddirDegree: string;
  windspeedKmph: string;
  windspeedMiles: string;
}

export interface WttrNearestArea {
  areaName: WttrValue[];
  country: WttrValue[];
  latitude: string;
  longitude: string;
  population?: string;
  region: WttrValue[];
  weatherUrl?: WttrValue[];
}

export interface WttrAstronomy {
  moon_illumination: string;
  moon_phase: string;
  moonrise: string;
  moonset: string;
  sunrise: string;
  sunset: string;
}

export interface WttrHourly {
  DewPointC: string;
  DewPointF: string;
  FeelsLikeC: string;
  FeelsLikeF: string;
  HeatIndexC: string;
  HeatIndexF: string;
  WindChillC: string;
  WindChillF: string;
  WindGustKmph: string;
  WindGustMiles: string;
  chanceoffog: string;
  chanceoffrost: string;
  chanceofhightemp: string;
  chanceofovercast: string;
  chanceofrain: string;
  chanceofremdry: string;
  chanceofsnow: string;
  chanceofsunshine: string;
  chanceofthunder: string;
  chanceofwindy: string;
  cloudcover: string;
  diffRad?: string;
  humidity: string;
  precipInches: string;
  precipMM: string;
  pressure: string;
  pressureInches: string;
  shortRad?: string;
  tempC: string;
  tempF: string;
  time: string;
  uvIndex: string;
  visibility: string;
  visibilityMiles: string;
  weatherCode: string;
  weatherDesc: WttrValue[];
  winddir16Point: string;
  winddirDegree: string;
  windspeedKmph: string;
  windspeedMiles: string;
}

export interface WttrWeatherDay {
  astronomy: WttrAstronomy[];
  avgtempC: string;
  avgtempF: string;
  date: string;
  hourly: WttrHourly[];
  maxtempC: string;
  maxtempF: string;
  mintempC: string;
  mintempF: string;
  sunHour: string;
  totalSnow_cm: string;
  uvIndex: string;
}

export interface WttrResponse {
  current_condition: WttrCurrentCondition[];
  nearest_area: WttrNearestArea[];
  request: { query: string; type: string }[];
  weather: WttrWeatherDay[];
}

export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'haze'
  | 'rain'
  | 'storm'
  | 'snow';

export interface NormalizedHour {
  timeLabel: string; // e.g., "09:00"
  hour24: number;
  tempC: number;
  feelsLikeC: number;
  dewPointC: number;
  humidity: number;
  windKmph: number;
  windGustKmph: number;
  windDir16: string;
  windDirDeg: number;
  chanceOfRain: number;
  chanceOfThunder: number;
  chanceOfFog: number;
  chanceOfFrost: number;
  chanceOfSunshine: number;
  cloudCover: number;
  uvIndex: number;
  visibilityKm: number;
  pressureHpa: number;
  precipMm: number;
  shortRad: number;
  weatherDesc: string;
  weatherCode: number;
  category: WeatherCategory;
}

export interface NormalizedDay {
  date: string; // YYYY-MM-DD
  dayShort: string; // Mon
  dayFull: string; // Monday
  dateLabel: string; // Dec 22
  source: 'wttr.in' | 'open-meteo';
  maxTempC: number;
  minTempC: number;
  avgTempC: number;
  uvIndex: number;
  sunHours: number;
  chanceOfRain: number;
  chanceOfThunder: number;
  chanceOfFog: number;
  chanceOfFrost: number;
  avgHumidity: number;
  maxWindKmph: number;
  maxGustKmph: number;
  windDir16: string;
  windDirDeg: number;
  avgVisibilityKm: number;
  avgPressureHpa: number;
  avgCloudCover: number;
  precipMm: number;
  weatherDesc: string;
  weatherCode: number;
  category: WeatherCategory;
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  moonPhase: string;
  moonIllumination: number;
  hourly: NormalizedHour[];
}

export interface AirQualityData {
  usAqi: number;
  pm25: number;
  pm10: number;
  ozone: number;
  category: 'Good' | 'Moderate' | 'Sensitive' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  source: 'open-meteo';
}

export interface WeatherBundle {
  query: string;
  locationName: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  fetchedAt: number;
  observationTime: string;
  fromCache: boolean;
  current: {
    tempC: number;
    feelsLikeC: number;
    humidity: number;
    windKmph: number;
    windDir16: string;
    windDirDeg: number;
    uvIndex: number;
    visibilityKm: number;
    pressureHpa: number;
    cloudCover: number;
    precipMm: number;
    chanceOfRain: number;
    weatherDesc: string;
    weatherCode: number;
    category: WeatherCategory;
  };
  days: NormalizedDay[];
  airQuality: AirQualityData | null;
  rawWttr: WttrResponse;
}

export interface GeocodingResult {
  id: number;
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export type LocationTag = 'Native' | 'Home' | 'Office' | 'Workspace' | 'Other';

export interface SavedLocation {
  id: string;
  query: string;
  label: string;
  tag: LocationTag;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  lastTempC?: number;
  lastCategory?: WeatherCategory;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  tempUnit: 'C' | 'F';
  speedUnit: 'kmh' | 'mph';
  defaultLocation: string;
  nativeLocationSet: boolean;
  favorites: SavedLocation[];
  recentSearches: string[];
}

export type AdvisoryRating = 'Ideal' | 'Good' | 'Fair' | 'Caution' | 'Avoid';

export interface LifestyleAdvisory {
  id: string;
  title: string;
  rating: AdvisoryRating;
  headline: string;
  detail: string;
  bestWindow: string;
  metrics: string;
}
