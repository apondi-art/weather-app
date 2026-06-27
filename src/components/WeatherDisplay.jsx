import './WeatherDisplay.css'

function WeatherDisplay({ location, data }) {
  const { current, current_units } = data
  const time = new Date(current.time).toLocaleString()

  return (
    <div className="weather-card">
      <div className="weather-city">
        <h2>{location.name}</h2>
        <p className="weather-region">
          {[location.admin1, location.country].filter(Boolean).join(', ')}
        </p>
      </div>

      <div className="weather-grid">
        <div className="weather-stat">
          <span className="stat-icon">🌡️</span>
          <span className="stat-value">{current.temperature_2m}{current_units.temperature_2m}</span>
          <span className="stat-label">Temperature</span>
        </div>
        <div className="weather-stat">
          <span className="stat-icon">💨</span>
          <span className="stat-value">{current.wind_speed_10m} {current_units.wind_speed_10m}</span>
          <span className="stat-label">Wind Speed</span>
        </div>
        <div className="weather-stat">
          <span className="stat-icon">💧</span>
          <span className="stat-value">{current.relative_humidity_2m}{current_units.relative_humidity_2m}</span>
          <span className="stat-label">Humidity</span>
        </div>
      </div>

      <p className="weather-time">Reading taken: {time}</p>
    </div>
  )
}

export default WeatherDisplay
