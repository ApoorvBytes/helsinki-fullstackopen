
import { useState, useEffect } from 'react'
import axios from 'axios'

const App = () => {
  const [countries, setCountries] = useState([])
  const [searchName, setSearchName] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [weather, setWeather] = useState(null)
  const [weatherError, setWeatherError] = useState(null)

  // Fetch all countries
  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setCountries(response.data)
      })
      .catch(error => {
        console.error('Error fetching countries:', error)
      })
  }, [])

  const handleSearchChange = (event) => {
    setSearchName(event.target.value)
    setSelectedCountry(null)
  }

  const showCountry = (country) => {
    setSelectedCountry(country)
  }

  // Filter countries
  const countriesToShow = countries.filter(country =>
    country.name.common
      .toLowerCase()
      .includes(searchName.toLowerCase())
  )

  const countryToShow =
    selectedCountry ||
    (countriesToShow.length === 1 ? countriesToShow[0] : null)

  const capital = countryToShow?.capital?.[0]

  // Fetch weather for selected country's capital
  useEffect(() => {
    if (!capital) {
      setWeather(null)
      setWeatherError(null)
      return
    }

    const api_key = import.meta.env.VITE_WEATHER_API_KEY

    if (!api_key) {
      setWeather(null)
      setWeatherError('Weather API key is missing')
      return
    }

    setWeather(null)
    setWeatherError(null)

    axios
      .get('https://api.openweathermap.org/data/2.5/weather', {
        params: {
          q: capital,
          appid: api_key,
          units: 'metric'
        }
      })
      .then(response => {
        setWeather(response.data)
      })
      .catch(error => {
        console.error('Weather API error:', error)
        setWeatherError(
          'Weather information could not be loaded'
        )
      })
  }, [capital])

  return (
    <div>
      <h2>Find Countries</h2>

      <div>
        Find countries:
        <input
          value={searchName}
          onChange={handleSearchChange}
        />
      </div>

      {countriesToShow.length > 10 && (
        <p>Too many matches, specify another filter</p>
      )}

      {countriesToShow.length > 1 &&
        countriesToShow.length <= 10 &&
        !selectedCountry && (
          <ul>
            {countriesToShow.map(country => (
              <li key={country.cca3}>
                {country.name.common}
                {' '}
                <button onClick={() => showCountry(country)}>
                  Show
                </button>
              </li>
            ))}
          </ul>
        )}

      {countryToShow && (
        <div>
          <h2>{countryToShow.name.common}</h2>

          <p>
            Capital: {countryToShow.capital?.join(', ')}
          </p>

          <p>
            Area: {countryToShow.area} km²
          </p>

          <h3>Languages</h3>

          <ul>
            {Object.values(countryToShow.languages || {}).map(
              language => (
                <li key={language}>{language}</li>
              )
            )}
          </ul>

          <img
            src={countryToShow.flags.png}
            alt={`Flag of ${countryToShow.name.common}`}
            width="150"
          />

          <h3>Weather in {capital}</h3>

          {weatherError && (
            <p style={{ color: 'red' }}>
              {weatherError}
            </p>
          )}

          {weather && (
            <div>
              <p>
                Temperature: {weather.main.temp} °C
              </p>

              <p>
                Weather: {weather.weather[0].description}
              </p>

              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
              />

              <p>
                Wind speed: {weather.wind.speed} m/s
              </p>
            </div>
          )}
        </div>
      )}

      {searchName !== '' && countriesToShow.length === 0 && (
        <p>No matching countries found.</p>
      )}
    </div>
  )
}

export default App
