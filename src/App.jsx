import { useState } from 'react'
import SearchForm from './components/SearchForm'
import LocationResults from './components/LocationResults'
import WeatherDisplay from './components/WeatherDisplay'
import './App.css'

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast'

// States: idle | searching | results_found | no_results | search_error | loading_weather | weather_shown
function App() {
  const [status, setStatus] = useState('idle')
  const [query, setQuery] = useState('')
  const [locationResults, setLocationResults] = useState([])
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [weatherData, setWeatherData] = useState(null)
  const [error, setError] = useState(null)

  async function handleSearch(cityName) {
    setQuery(cityName)
    setStatus('searching')
    setError(null)
    setLocationResults([])
    setWeatherData(null)
    setSelectedLocation(null)

    try {
      const res = await fetch(`${GEOCODE_URL}?name=${encodeURIComponent(cityName)}&count=5`)
      if (!res.ok) throw new Error('Failed to fetch locations')
      const data = await res.json()

      if (!data.results || data.results.length === 0) {
        setStatus('no_results')
        return
      }

      if (data.results.length === 1) {
        fetchWeather(data.results[0])
      } else {
        setLocationResults(data.results)
        setStatus('results_found')
      }
    } catch (err) {
      setError(err.message)
      setStatus('search_error')
    }
  }

  async function fetchWeather(location) {
    setSelectedLocation(location)
    setStatus('loading_weather')
    setError(null)

    try {
      const { latitude, longitude } = location
      const res = await fetch(
        `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m`
      )
      if (!res.ok) throw new Error('Failed to fetch weather')
      const data = await res.json()
      setWeatherData(data)
      setStatus('weather_shown')
    } catch (err) {
      setError(err.message)
      setStatus('search_error')
    }
  }

  function handleReset() {
    setStatus('idle')
    setQuery('')
    setLocationResults([])
    setSelectedLocation(null)
    setWeatherData(null)
    setError(null)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Weather Lookup</h1>
        <p>Search any city to get current weather conditions</p>
      </header>

      <main className="app-main">
        <SearchForm onSearch={handleSearch} onSelect={fetchWeather} isLoading={status === 'searching'} />

        {status === 'searching' && (
          <div className="status-card">
            <div className="spinner"></div>
            <p>Searching for "{query}"...</p>
          </div>
        )}

        {status === 'no_results' && (
          <div className="status-card error-card">
            <p>No cities found for "<strong>{query}</strong>". Try a different spelling.</p>
          </div>
        )}

        {status === 'search_error' && (
          <div className="status-card error-card">
            <p>Something went wrong: {error}</p>
          </div>
        )}

        {status === 'results_found' && (
          <LocationResults results={locationResults} onSelect={fetchWeather} />
        )}

        {status === 'loading_weather' && (
          <div className="status-card">
            <div className="spinner"></div>
            <p>Loading weather for {selectedLocation?.name}...</p>
          </div>
        )}

        {status === 'weather_shown' && weatherData && (
          <>
            <WeatherDisplay location={selectedLocation} data={weatherData} />
            <button className="reset-btn" onClick={handleReset}>Search another city</button>
          </>
        )}
      </main>
    </div>
  )
}

export default App
