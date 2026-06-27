# Weather Lookup App

A weather search app built with React and Vite. Search any city to get live current weather conditions using two chained API calls — no API key required.

## Features

- **Autocomplete search** — live city suggestions as you type (debounced, with AbortController to prevent race conditions)
- **Multiple match handling** — if a city name exists in several countries, pick the right one
- **Current weather display** — temperature, wind speed, humidity, and reading time
- **Loading & error states** — distinct indicators for each step of the fetch flow
- **Accessible** — ARIA combobox pattern, keyboard navigation (↑ ↓ Enter Escape), visible label
- **Responsive** — works on mobile and desktop

## APIs Used

| API | Purpose |
|-----|---------|
| [Open-Meteo Geocoding](https://geocoding-api.open-meteo.com) | Convert city name → latitude/longitude |
| [Open-Meteo Weather](https://api.open-meteo.com) | Fetch current weather from coordinates |

No authentication or API key needed.

## Project Structure

```
src/
├── App.jsx                      # State machine + API calls
├── App.css
├── index.css
└── components/
    ├── SearchForm.jsx            # Input with live autocomplete dropdown
    ├── SearchForm.css
    ├── LocationResults.jsx       # Clickable list when multiple cities match
    ├── LocationResults.css
    ├── WeatherDisplay.jsx        # Weather card (temp, wind, humidity)
    └── WeatherDisplay.css
```

## State Machine

```
idle → searching → results_found → loading_weather → weather_shown
                 → no_results
      → search_error
```

## Getting Started

```bash
npm install
npm run dev
```

App runs at http://localhost:5173

```bash
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run linter
```

## Tech Stack

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
- [Open-Meteo API](https://open-meteo.com/) — free, no auth required
