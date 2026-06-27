import { useState, useEffect, useRef } from 'react'
import './SearchForm.css'

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const LISTBOX_ID = 'city-suggestions'

function SearchForm({ onSearch, onSelect, isLoading }) {
  const [input, setInput] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const debounceTimer = useRef(null)
  const abortController = useRef(null)
  const wrapperRef = useRef(null)

  // Debounce + AbortController: fetch suggestions 300ms after user stops typing
  useEffect(() => {
    const trimmed = input.trim()

    if (trimmed.length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(async () => {
      // Cancel any in-flight request before starting a new one
      if (abortController.current) abortController.current.abort()
      abortController.current = new AbortController()

      try {
        const res = await fetch(
          `${GEOCODE_URL}?name=${encodeURIComponent(trimmed)}&count=5`,
          { signal: abortController.current.signal }
        )
        const data = await res.json()
        if (data.results && data.results.length > 0) {
          setSuggestions(data.results)
          setShowSuggestions(true)
          setActiveIndex(-1)
        } else {
          setSuggestions([])
          setShowSuggestions(false)
        }
      } catch (err) {
        // Ignore abort errors — they are intentional
        if (err.name !== 'AbortError') setSuggestions([])
      }
    }, 300)

    return () => clearTimeout(debounceTimer.current)
  }, [input])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = input.trim()
    if (trimmed) {
      setShowSuggestions(false)
      setSuggestions([])
      onSearch(trimmed)
    }
  }

  function handleSuggestionClick(location) {
    setInput(location.name)
    setShowSuggestions(false)
    setSuggestions([])
    onSelect(location)
  }

  function handleKeyDown(e) {
    if (!showSuggestions || suggestions.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, -1))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      handleSuggestionClick(suggestions[activeIndex])
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
      setActiveIndex(-1)
    }
  }

  const activeOptionId = activeIndex >= 0 ? `suggestion-${activeIndex}` : undefined

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <form className="search-form" onSubmit={handleSubmit}>
        <div className="input-wrapper">
          <label htmlFor="city-input" className="visually-hidden">City name</label>
          <input
            id="city-input"
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
            aria-controls={LISTBOX_ID}
            aria-activedescendant={activeOptionId}
            className="search-input"
            placeholder="Enter a city name..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            disabled={isLoading}
            autoComplete="off"
          />
          {showSuggestions && suggestions.length > 0 && (
            <ul
              id={LISTBOX_ID}
              role="listbox"
              aria-label="City suggestions"
              className="suggestions-dropdown"
            >
              {suggestions.map((loc, i) => (
                <li
                  key={loc.id}
                  id={`suggestion-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  className={`suggestion-item ${i === activeIndex ? 'active' : ''}`}
                  onMouseDown={() => handleSuggestionClick(loc)}
                >
                  <span className="sug-name">{loc.name}</span>
                  <span className="sug-detail">
                    {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="submit" className="search-btn" disabled={isLoading || !input.trim()}>
          {isLoading ? 'Searching...' : 'Search'}
        </button>
      </form>
    </div>
  )
}

export default SearchForm
