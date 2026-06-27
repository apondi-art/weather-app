import './LocationResults.css'

function LocationResults({ results, onSelect }) {
  return (
    <div className="location-results">
      <h2>Multiple matches found — pick one:</h2>
      <ul>
        {results.map((loc) => (
          <li key={loc.id}>
            <button className="location-btn" onClick={() => onSelect(loc)}>
              <span className="loc-name">{loc.name}</span>
              <span className="loc-detail">
                {[loc.admin1, loc.country].filter(Boolean).join(', ')}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default LocationResults
