
import React, { useEffect, useState } from 'react';
import './style.css';

const getWeatherIcon = (icon) =>
  `https://openweathermap.org/img/wn/${icon}@2x.png`;

const formatDay = (date, index) => {
  if (index === 0) return 'Today';

  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
  });
};

const formatCityTime = (timestamp, timezone) => {
  return new Date((timestamp + timezone) * 1000)
    .toISOString()
    .slice(11, 16);
};

export default function App() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [weather, setWeather] = useState(null);

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Retrieve weather for a selected location
  const loadWeather = async (location) => {
    setLoading(true);
    setError('');
    setShowSuggestions(false);
    setSuggestions([]);
    setQuery('');

    try {
      const response = await fetch(
        `/api/weather?lat=${encodeURIComponent(
          location.latitude
        )}&lon=${encodeURIComponent(location.longitude)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load weather.');
      }

      // Convert country code into its full country name
      const countryNames = new Intl.DisplayNames(['en'], {
        type: 'region',
      });

      const countryName = countryNames.of(location.country);

      // Preserve the selected city instead of displaying
      // the nearby locality returned by OpenWeather
      setWeather({
        ...data,
        location: {
          ...data.location,
          name: location.name,
          country: [
            location.state,
            countryName,
          ].filter(Boolean).join(', '),
        },
      });

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // Load Bengaluru weather when the application starts
  useEffect(() => {
    const loadDefaultCity = async () => {
      try {
        const response = await fetch('/api/geocode?city=Bengaluru');

        const data = await response.json();

        if (!response.ok || !data.results?.length) {
          throw new Error('Unable to find the default city.');
        }

        await loadWeather(data.results[0]);

      } catch (err) {
        setError(
          'Unable to load weather. Please try searching for a city.'
        );
        setLoading(false);
      }
    };

    loadDefaultCity();
  }, []);

  // Search cities as the user types
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setSearching(true);

      try {
        const response = await fetch(
          `/api/geocode?city=${encodeURIComponent(query.trim())}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'City search failed.');
        }

        if (!cancelled) {
          setSuggestions(data.results || []);
          setShowSuggestions(true);
        }

      } catch (err) {
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSearch = (event) => {
    event.preventDefault();

    if (suggestions.length > 0) {
      loadWeather(suggestions[0]);
    } else if (query.trim().length >= 2) {
      setShowSuggestions(true);
    }
  };

  const selectCity = (location) => {
    loadWeather(location);
  };

  const current = weather?.current;
  const daily = weather?.daily || [];

  return (
    <div className="app">

      {/* Navigation */}
      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">☁</span>
          <span>
            Weather<span className="brand-highlight">Vista</span>
          </span>
        </div>

        <span className="nav-tag">YOUR WEATHER COMPANION</span>
      </header>

      <main className="main-content">

        {/* Welcome and search */}
        <section className="welcome">
          <div>
            <p className="eyebrow">WEATHER OVERVIEW</p>

            <h1>
              Discover your <span>sky.</span>
            </h1>

            <p className="subtitle">
              Real-time weather insights, wherever life takes you.
            </p>
          </div>

          <div className="search-wrapper">
            <form className="search-box" onSubmit={handleSearch}>
              <span className="search-icon">⌕</span>

              <input
                type="text"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => {
                  if (suggestions.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                placeholder="Search a city..."
                autoComplete="off"
                aria-label="Search for a city"
                aria-expanded={showSuggestions}
              />

              <button type="submit">Search</button>
            </form>

            {showSuggestions && query.trim().length >= 2 && (
              <div className="suggestions">

                {searching && (
                  <div className="suggestion-message">
                    Searching cities...
                  </div>
                )}

                {!searching && suggestions.length === 0 && (
                  <div className="suggestion-message">
                    No matching cities found.
                  </div>
                )}

                {!searching &&
                  suggestions.map((location, index) => (
                    <button
                      type="button"
                      className="suggestion-item"
                      key={`${location.name}-${location.country}-${index}`}
                      onClick={() => selectCity(location)}
                    >
                      <span className="suggestion-location">
                        <strong>{location.name}</strong>

                        <small>
                          {[location.state, location.country]
                            .filter(Boolean)
                            .join(', ')}
                        </small>
                      </span>

                      <span className="suggestion-arrow">→</span>
                    </button>
                  ))}

              </div>
            )}
          </div>
        </section>

        {/* Error message */}
        {error && (
          <div className="error-message">
            <span>⚠</span> {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="loading">
            <div className="loader"></div>
            <p>Gathering weather insights...</p>
          </div>
        )}

        {/* Weather dashboard */}
        {weather && current && !loading && (
          <>

            {/* Main weather card */}
            <section className="weather-hero">
              <div className="hero-left">
                <div className="location-label">
                  CURRENT LOCATION
                </div>

                <h2>{weather.location.name}</h2>

                <p className="country">
                  {weather.location.country}
                </p>

                <div className="temperature">
                  {Math.round(current.temperature)}°<span>C</span>
                </div>

                <p className="condition">
                  {current.description}
                </p>

                <p className="feels">
                  Feels like {Math.round(current.feelsLike)}°C
                </p>
              </div>

              <div className="hero-right">
                <img
                  src={getWeatherIcon(current.icon)}
                  alt={current.description}
                  className="weather-illustration"
                />

                <p>LIVE WEATHER</p>

                <span>
                  Updated at{' '}
                  {formatCityTime(
                    Math.floor(Date.now() / 1000),
                    weather.location.timezone
                  )}
                </span>
              </div>
            </section>

            {/* Weather details */}
            <section className="section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">AT A GLANCE</p>
                  <h3>Weather conditions</h3>
                </div>

                <span className="live-indicator">
                  ● LIVE DATA
                </span>
              </div>

              <div className="details-grid">

                <div className="detail-card">
                  <span className="detail-icon">💧</span>
                  <p>Humidity</p>
                  <h3>{current.humidity}%</h3>
                  <small>Relative humidity</small>
                </div>

                <div className="detail-card">
                  <span className="detail-icon">💨</span>
                  <p>Wind speed</p>

                  <h3>
                    {current.windSpeed} <small>m/s</small>
                  </h3>

                  <small>Current wind speed</small>
                </div>

                <div className="detail-card">
                  <span className="detail-icon">🌡️</span>
                  <p>Feels like</p>
                  <h3>{Math.round(current.feelsLike)}°C</h3>
                  <small>Perceived temperature</small>
                </div>

              </div>
            </section>

            {/* Five-day forecast */}
            <section className="section forecast-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">PLAN AHEAD</p>
                  <h3>5-day forecast</h3>
                </div>
              </div>

              <div className="forecast-grid">
                {daily.map((day, index) => (
                  <div className="forecast-card" key={day.date}>
                    <p className="forecast-day">
                      {formatDay(day.date, index)}
                    </p>

                    <img
                      src={getWeatherIcon(day.icon)}
                      alt={day.description}
                      className="forecast-icon"
                    />

                    <p className="forecast-condition">
                      {day.description}
                    </p>

                    <div className="forecast-temp">
                      <strong>{day.temp_max}°</strong>
                      <span>{day.temp_min}°</span>
                    </div>

                    <small>
                      ☔ {day.precipitationProbability}%
                    </small>
                  </div>
                ))}
              </div>
            </section>

          </>
        )}

      </main>

      {/* Developer attribution */}
      <footer>
        <div className="footer-brand">
          <span className="brand-icon">☁</span>
          <span>
            Weather<span className="brand-highlight">Vista</span>
          </span>
        </div>

        <div className="footer-credit">
          <p>
            Designed & Developed by{' '}
            <strong>Mohammed Rihan</strong>
          </p>

          <span>
            Built with React.js · Powered by OpenWeather API
          </span>
        </div>

        <p className="copyright">
          © 2026 WeatherVista
        </p>
      </footer>

    </div>
  );
}
