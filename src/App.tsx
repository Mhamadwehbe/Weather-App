import { useState } from "react";
import "./App.css";

type WeatherData = {
  name: string;
  country: string;
  population: number;
  temperature: number;
  humidity: number;
  windspeed: number;
  description: string;
  weatherCode: number;
};

function App() {
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getWeatherName = (code: number) => {
    if (code === 0) return "Clear";
    if (code === 1 || code === 2 || code === 3) return "Cloudy";
    if (
      [45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(
        code
      )
    )
      return "Rain";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
    if ([95, 96, 99].includes(code)) return "Storm";
    return "Weather";
  };

  const getWeatherIcon = (code: number) => {
    if (code === 0) return "☀️";
    if (code === 1 || code === 2 || code === 3) return "☁️";
    if (
      [45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(
        code
      )
    )
      return "🌧️";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
    if ([95, 96, 99].includes(code)) return "⛈️";
    return "🌍";
  };

  const getBackgroundClass = (code: number) => {
    if (code === 0) return "clear-bg";
    if (code === 1 || code === 2 || code === 3) return "cloudy-bg";
    if (
      [45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(
        code
      )
    )
      return "rain-bg";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow-bg";
    if ([95, 96, 99].includes(code)) return "storm-bg";
    return "default-bg";
  };

  const fetchWeather = async () => {
    if (!query.trim()) {
      setError("Please enter a city name.");
      setWeather(null);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          query
        )}&count=1&language=en&format=json`
      );

      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found.");
      }

      const city = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`
      );

      const weatherData = await weatherRes.json();

      setWeather({
        name: city.name,
        country: city.country || "Unknown",
        population: city.population || 0,
        temperature: weatherData.current.temperature_2m,
        humidity: weatherData.current.relative_humidity_2m,
        windspeed: weatherData.current.wind_speed_10m,
        description: getWeatherName(weatherData.current.weather_code),
        weatherCode: weatherData.current.weather_code,
      });

      setQuery("");
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = async (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter") {
      await fetchWeather();
    }
  };

  const bgClass = weather ? getBackgroundClass(weather.weatherCode) : "default-bg";

  return (
    <div className={`app ${bgClass}`}>
      <div className="overlay">
        <div className="top-section">
          <input
            type="text"
            placeholder="Search city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="search-input"
          />
          <button onClick={fetchWeather} className="search-btn">
            Search
          </button>
        </div>

        {loading && <p className="message">Loading...</p>}
        {error && <p className="error">{error}</p>}

        {weather && (
          <div className="cards-container">
            <div className="weather-card">
              <h2>
                {weather.name}, {weather.country}
              </h2>
              <div className="icon">{getWeatherIcon(weather.weatherCode)}</div>
              <p className="main-temp">{Math.round(weather.temperature)}°C</p>
              <p>{weather.description}</p>
              <p>Humidity: {weather.humidity}%</p>
              <p>Wind Speed: {weather.windspeed} km/h</p>
            </div>

            <div className="info-card">
              <h2>{weather.name}</h2>
              <p>{weather.country}</p>
              <p>Population: {weather.population.toLocaleString()}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;