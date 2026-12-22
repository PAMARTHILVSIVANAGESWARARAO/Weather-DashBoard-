# Skylight Weather

A responsive **7-day Weather & Daily Conditions Dashboard** powered by **`wttr.in`** (`https://wttr.in/kurellagudem?format=j1`), featuring a user-saved **Native location**, **multiple labeled places** (**Home, Office, Workspace, Native, Other**), **Light & Dark theming**, persistent `localStorage` preferences, **Framer Motion** animations, **Tailwind CSS v4**, and **DaisyUI v5**.

Built with practical everyday decision-making in mind—answering not only *what* the weather is, but whether today is good for **drying clothes outdoors, planting/gardening, outdoor play, road travel, morning walks, home ventilation, washing a car, or stargazing**.

<a href="https://weather-dashboard-pp61.onrender.com/"><img src="./ThumbNail.png"></a>
---

## Features

- **Live Weather from `wttr.in` (`?format=j1`)**: Fetches current observations, 3-hourly breakdowns (temperature, feels-like, dew point, humidity, wind gusts, visibility, pressure, UV index, rain probability, and solar shortwave radiation `shortRad`), plus astronomy (sunrise, sunset, moonrise, moonset, moon phase & illumination).
- **Full 7-Day Forecast**: Displays Days 1–3 directly from `wttr.in` and seamlessly extends Days 4–7 (plus live US **Air Quality / PM2.5 / PM10**) using **Open-Meteo** for the exact latitude/longitude returned by `wttr.in`.
- **Manual Native Location (No Browser Auto-Detection)**: Prompts you to enter and save your **Native location** (defaulting to **Kurellagudem**) directly in `localStorage` so the app loads your chosen town cleanly every time without requesting intrusive GPS permissions.
- **Multiple Labeled Locations (Home, Office, Workspace & More)**: Add, nickname, switch between, pin as Native, or remove multiple saved locations right from the **Places & Settings** drawer and quick-switcher strip.
- **Daily Conditions Guide (Lifestyle Advisories)**:
  - **Clothes Drying / Laundry** — Outdoor drying verdict, estimated drying time, humidity, wind, rain, solar radiation, and haze warnings.
  - **Planting & Gardening** — Transplanting, watering, frost, heat-stress, and rainfall guidance.
  - **Outdoor Play & Sports** — Balances heat, UV index, wind gusts, thunder risk, and air quality.
  - **Travel & Commuting** — Highlights early-morning mist/fog visibility drops, rain slickness, and wind gusts.
  - **Walk & Jogging Window** — Automatically scans 3-hourly intervals to recommend the most comfortable hour of the day.
  - **Home Ventilation**, **Car Wash** (checks tomorrow's rain risk too!), **Sky & Moon Watch**, and **What to Wear**.
- **Interactive Hourly Timeline Chart**: Smooth SVG area/curve chart with hover inspection and metric switching across **Temperature, Rain %, Humidity, Wind, UV Index, and Solar Radiation (`W/m²`)**.
- **Light & Dark Themes + Persistent Preferences**: Syncs Tailwind v4 `.dark` and DaisyUI `data-theme`, storing theme, `°C/°F`, `km/h`/`mph`, default location, pinned favorites, recent searches, and geolocation choice in `localStorage`.
- **API Inspector & Exports**: Built-in slide-over drawer to inspect live `wttr.in` JSON, copy ready-to-run `cURL`, JavaScript, and Python snippets, and download **7-Day CSV** or **raw JSON** files.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) + DaisyUI v5 |
| Motion | Framer Motion (`MotionConfig reducedMotion="user"`) |
| Icons | Lucide React + custom animated SVG weather illustrations |
| Primary Weather Source | `https://wttr.in/<location>?format=j1` |
| 7-Day Extension & AQI | Open-Meteo Forecast & Air Quality APIs (no API key required) |
| Place Search | Open-Meteo Geocoding API |
| Client Persistence | `localStorage` (preferences + 15-minute TTL response cache) |

---

## Project Architecture

```text
src/
├── components/
│   ├── DataDrawer.tsx       # Saved places, preferences, API snippets, CSV/JSON export
│   ├── ForecastStrip.tsx    # 7-day interactive forecast card row
│   ├── Gauges.tsx           # UV arc gauge, vertical capsule meters, wind compass, sun progress
│   ├── HourlyChart.tsx      # Interactive SVG area chart (Temp, Rain, Humidity, Wind, UV, Solar)
│   ├── LifestyleGrid.tsx    # Clothes drying, planting, play, travel & daily readiness cards
│   ├── LocationSidebar.tsx  # Search autocomplete, geolocation, hero icon, weather banner
│   └── WeatherIcons.tsx     # Animated SVG weather artwork
├── hooks/
│   └── usePreferences.ts    # Persistent localStorage preferences & dual-theme sync
├── services/
│   └── weatherApi.ts        # wttr.in client, Open-Meteo 7-day/AQI extension, geocoding, caching
├── types/
│   └── weather.ts           # TypeScript interfaces for raw wttr.in & normalized models
├── utils/
│   └── weatherLogic.ts      # Meteorological formulas, lifestyle advisories, units, CSV/JSON export
├── App.tsx                  # Main responsive dashboard layout & state orchestration
├── index.css                # Tailwind v4 + @custom-variant dark + DaisyUI v5 setup
└── main.tsx                 # React entry point
```

---

## Data Extraction & Web Scraping Context

When building weather tools, developers often start with the idea of **web scraping** weather portals (HTML DOM parsing). **`wttr.in`** is especially popular in scraping and automation communities because it eliminates fragile HTML parsing by exposing **structured machine-readable output** alongside terminal/HTML formats.

### 1. Comparing Scraping Strategies for `wttr.in`

| Strategy | Endpoint Example | Pros | Trade-offs |
| --- | --- | --- | --- |
| **Structured JSON (Recommended)** | `https://wttr.in/kurellagudem?format=j1` | Stable typed schema, full 3-hourly metrics, astronomy, solar radiation, zero brittle CSS selectors | Returns 3 forecast days (extended to 7 days in this app via Open-Meteo) |
| **Custom One-Line Format** | `https://wttr.in/kurellagudem?format=%l:+%c+%t+%h+%w` | Ultra-lightweight for shell scripts, status bars, cron jobs | Minimal detail; no hourly array |
| **Plain Text / ANSI Scraping** | `https://wttr.in/kurellagudem?T` | Human-readable ASCII table | Fragile regex parsing if layout spacing shifts |
| **HTML DOM Scraping** | `https://wttr.in/kurellagudem` | Works when a site has no API | High bandwidth, breaks on markup updates, heavier parser cost |

### 2. Fetching the JSON Payload (`format=j1`)

#### cURL + `jq`
```bash
curl -s "https://wttr.in/kurellagudem?format=j1" | jq '{
  area: .nearest_area[0].areaName[0].value,
  temp_C: .current_condition[0].temp_C,
  feels_like_C: .current_condition[0].FeelsLikeC,
  humidity: .current_condition[0].humidity,
  desc: .current_condition[0].weatherDesc[0].value,
  sunrise: .weather[0].astronomy[0].sunrise,
  sunset: .weather[0].astronomy[0].sunset
}'
```

#### JavaScript / Browser / Node.js
```js
const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), 10000);

try {
  const res = await fetch('https://wttr.in/kurellagudem?format=j1', {
    signal: controller.signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();

  const current = data.current_condition[0];
  const today = data.weather[0];
  console.log({
    location: data.nearest_area[0].areaName[0].value,
    tempC: Number(current.temp_C),
    condition: current.weatherDesc[0].value,
    rainPeakPct: Math.max(...today.hourly.map((h) => Number(h.chanceofrain))),
    moonPhase: today.astronomy[0].moon_phase,
  });
} finally {
  clearTimeout(timer);
}
```

#### Python (`requests` + fallback HTML note)
```python
import requests

def fetch_weather(city: str = "kurellagudem") -> dict:
    url = f"https://wttr.in/{city}?format=j1"
    headers = {"User-Agent": "SkylightWeather/1.0 (educational dashboard)"}
    resp = requests.get(url, headers=headers, timeout=10)
    resp.raise_for_status()
    return resp.json()

data = fetch_weather("kurellagudem")
cur = data["current_condition"][0]
print(f"Temp: {cur['temp_C']}°C | Humidity: {cur['humidity']}% | {cur['weatherDesc'][0]['value']}")
```

> **Note on HTML scraping:** If a target weather website does *not* provide `?format=j1` or a JSON API, Python libraries like `BeautifulSoup` (`bs4`), `lxml`, or headless browsers (`Playwright`) are typically used. Always inspect the network tab first—many sites load data from an internal JSON XHR endpoint that is faster, cleaner, and lighter on the server than scraping rendered HTML.

### 3. Production Reliability & Ethical Scraping Practices

This dashboard implements several real-world resilience patterns essential for data extraction:

1. **Client-Side TTL Caching (15 minutes)**: Responses are cached in `localStorage` under `skylight_cache_v1_<query>` so repeat visits are instantaneous and avoid redundant upstream requests.
2. **Stale-While-Offline Fallback**: If `wttr.in` times out or returns a transient error, the app gracefully displays the last saved snapshot with a clear *"Showing cached snapshot"* notice and a manual Refresh button.
3. **Request Timeouts (`AbortController`)**: Every outbound fetch is bounded (5.5s–10s) so slow upstream responses never freeze the UI.
4. **Input Encoding**: Location names and coordinates are encoded with `encodeURIComponent()` to prevent malformed URLs.
5. **Respectful Rate Limits**:
   - Search autocomplete is **debounced by 260 ms** and only triggers for queries with ≥ 2 characters.
   - No aggressive background polling loops.
   - Identify automated backend scrapers with a descriptive `User-Agent` and verify each source's `robots.txt` and Terms of Service.
6. **CORS Considerations**: `wttr.in` and Open-Meteo allow browser cross-origin requests directly. For third-party websites that block CORS, route requests through a small server-side proxy (e.g., Express/Cloudflare Worker) with rate limiting and caching.

---

## Understanding the `wttr.in` JSON Response

Key sections parsed by `src/services/weatherApi.ts`:

- **`current_condition[0]`**: Real-time `temp_C`, `FeelsLikeC`, `humidity`, `windspeedKmph`, `winddir16Point`, `winddirDegree`, `visibility`, `pressure`, `cloudcover`, `uvIndex`, `precipMM`, `weatherCode`, `weatherDesc[0].value`, and `observation_time`.
- **`nearest_area[0]`**: Closest weather station name (`areaName`), `region`, `country`, `latitude`, and `longitude`.
- **`weather[0..2]`**: Three daily forecasts containing:
  - `maxtempC`, `mintempC`, `avgtempC`, `sunHour`, `uvIndex`, `totalSnow_cm`
  - `astronomy[0]`: `sunrise`, `sunset`, `moonrise`, `moonset`, `moon_phase`, `moon_illumination`
  - `hourly[0..7]`: Eight 3-hour slices (`0`, `300`, `600`, `900`, `1200`, `1500`, `1800`, `2100`) with `chanceofrain`, `chanceofthunder`, `chanceoffog`, `chanceoffrost`, `DewPointC`, `WindGustKmph`, `shortRad`, and `diffRad`.

---

## How the Daily Lifestyle Verdicts Work

Each readiness card in `src/utils/weatherLogic.ts` uses transparent heuristics derived directly from the day's meteorological parameters:

- **Clothes Drying**: Evaluates daytime (09:00–18:00) rain probability, average humidity, wind speed, sunshine hours/solar radiation (`shortRad`), and haze conditions to estimate an outdoor drying window (`2–3 hrs`, `3–5 hrs`, `5–7 hrs`, or `Indoor rack`).
- **Planting & Garden**: Checks overnight frost risk (`minTempC <= 2°C`), extreme heat (`>= 36°C`), natural precipitation (`1–12 mm` benefits newly planted roots), gusts, and humidity.
- **Outdoor Play**: Penalizes thunderstorm probability, heavy rain, extreme UV, heat stress, strong wind, and poor AQI (`>= 101`).
- **Travel & Commute**: Flags low early-morning visibility (`<= 3.5 km` from mist/haze), rain risk, and wind gusts.
- **Walk & Jogging**: Scores every daytime/evening 3-hour interval by distance from ideal 21°C, rain probability, UV load, and humidity to surface the single best time slot.
- **Car Wash**: Looks at **both today's and tomorrow's** rain probability so you don't wash your car right before rain.
- **Home Ventilation & Sky Watch**: Combines haze/AQI warnings, humidity, night cloud cover, and real `moon_illumination` / `moon_phase` data.

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check
npm run lint

# Production build
npm run build
```

### Saved Native & Multi-Location Storage
- **No GPS / auto-detection prompts**: All saved locations live inside `localStorage` (`skylight_weather_prefs_v1`).
- Set or change your **Native location** anytime from the startup prompt or inside **Places → Native location (startup default)**.
- Add any number of **Home**, **Office**, **Workspace**, or custom-nicknamed places and switch between them in one click.

---

## Extending This Project

Ideas for further enhancements:
- Add a multi-city side-by-side comparison table.
- Add push/browser notifications for morning mist, rain onset, or ideal laundry windows.
- Convert into an installable **PWA** with a service worker for full offline access.
- Plot multi-day historical archives using Open-Meteo's Historical Weather API.
- Add an Express backend proxy route (`/api/weather`) with Redis/in-memory caching if deploying high-traffic automated scraping pipelines.

---

## License

Built for educational and personal use. Weather data courtesy of [`wttr.in`](https://wttr.in) and [Open-Meteo](https://open-meteo.com).
