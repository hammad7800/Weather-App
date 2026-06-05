
const $ = (id) => document.getElementById(id);

const els = {
  searchForm: $("searchForm"),
  cityInput: $("cityInput"),
  searchBtn: $("searchBtn"),

  status: $("status"),
  error: $("error"),

  unitBtn: $("unitBtn"),
  tempUnit: $("tempUnit"),

  locationName: $("locationName"),
  locationMeta: $("locationMeta"),

  temp: $("temp"),
  condition: $("condition"),
  conditionDesc: $("conditionDesc"),

  weatherIcon: $("weatherIcon"),
  localTime: $("localTime"),

  minTemp: $("minTemp"),
  maxTemp: $("maxTemp"),
  humidity: $("humidity"),
  wind: $("wind"),

  feelsLike: $("feelsLike"),
  clouds: $("clouds"),
  pressure: $("pressure"),
  precip: $("precip"),
};

let unit = "c"; // 'c' | 'f'

function setLoading(isLoading) {
  const hero = document.getElementById("hero");
  const card = document.querySelector(".search-card");
  if (!hero || !card) return;

  if (isLoading) {
    card.classList.add("loading");
    hero.classList.add("loading");
    if (els.searchBtn) els.searchBtn.disabled = true;
  } else {
    card.classList.remove("loading");
    hero.classList.remove("loading");
    if (els.searchBtn) els.searchBtn.disabled = false;
  }
}

function setStatus(text) {
  if (els.status) els.status.textContent = text || "";
}

function setError(text) {
  if (els.error) els.error.textContent = text || "";
}

function formatTemp(celsius) {
  if (celsius == null || Number.isNaN(Number(celsius))) return "—";
  const v = Number(celsius);
  if (unit === "c") return `${Math.round(v)}°C`;
  const f = v * 9/5 + 32;
  return `${Math.round(f)}°F`;
}

function getTempNumber() {
  // expects Open-Meteo to return celsius always; we only display based on `unit`.
  return;
}

function updateUnitUI() {
  if (!els.unitBtn || !els.tempUnit) return;
  els.tempUnit.textContent = unit === "c" ? "°C" : "°F";
  els.unitBtn.textContent = unit === "c" ? "°C" : "°F";
}

function mapWeatherIcon(code) {
  const n = Number(code);
  if (Number.isNaN(n)) return "⛅";

  // Open-Meteo weather codes (subset)
  if (n === 0) return "☀️";
  if (n === 1) return "🌤️";
  if (n === 2) return "⛅";
  if (n === 3) return "☁️";
  if (n >= 45 && n <= 48) return "🌫️";
  if (n >= 51 && n <= 57) return "🌦️";
  if (n >= 61 && n <= 67) return "🌧️";
  if (n >= 71 && n <= 77) return "❄️";
  if (n >= 80 && n <= 82) return "🌧️";
  if (n >= 85 && n <= 86) return "❄️";
  if (n >= 95 && n <= 99) return "⛈️";
  return "⛅";
}

function describeWeather(code) {
  const n = Number(code);
  if (Number.isNaN(n)) return "—";
  // Simple descriptions
  if (n === 0) return "Clear sky";
  if (n === 1) return "Mainly clear";
  if (n === 2) return "Partly cloudy";
  if (n === 3) return "Overcast";
  if (n >= 45 && n <= 48) return "Fog / depositing rime fog";
  if (n >= 51 && n <= 57) return "Drizzle";
  if (n >= 61 && n <= 67) return "Rain";
  if (n >= 71 && n <= 77) return "Snow";
  if (n >= 80 && n <= 82) return "Rain showers";
  if (n >= 85 && n <= 86) return "Snow showers";
  if (n >= 95 && n <= 99) return "Thunderstorm";
  return "Weather";
}

function safeNum(value) {
  if (value == null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function convertWind(kph) {
  const n = safeNum(kph);
  if (n == null) return "—";
  // Keep kph for simplicity (Open-Meteo wind is km/h)
  return `${Math.round(n)} km/h`;
}

function render(data) {
  const current = data.current;
  const daily = data.daily;
  const timezone = data.timezone;
  const timezoneOffsetSeconds = data.utc_offset_seconds;

  const lat = data.latitude;
  const lon = data.longitude;

  els.locationName.textContent = data.name || "—";

  const tzLabel = timezone ? timezone : "—";
  if (els.locationMeta) {
    const meta = [];
    if (lat != null && lon != null) meta.push(`Lat ${lat.toFixed(3)}, Lon ${lon.toFixed(3)}`);
    if (tzLabel) meta.push(tzLabel);
    els.locationMeta.textContent = meta.join(" • ") || "—";
  }

  // Current
  const tempC = safeNum(current?.temperature_2m);
  els.temp.textContent = tempC != null ? formatTemp(tempC).replace(/°[CF]$/, "") : "—";

  // Put unit at right side
  // However index wants #tempUnit; we already update.
  if (tempC == null) els.temp.textContent = "—";

  const iconCode = safeNum(current?.weather_code);
  els.weatherIcon.textContent = mapWeatherIcon(iconCode);
  els.condition.textContent = describeWeather(iconCode);

  if (els.conditionDesc) {
    const windKph = safeNum(current?.wind_speed_10m);
    const windText = windKph != null ? `${Math.round(windKph)} km/h wind` : "";
    els.conditionDesc.textContent = windText || "—";
  }

  if (els.localTime && timezone) {
    const now = new Date();
    // timezoneOffsetSeconds is provided by Open-Meteo (in seconds). We'll approximate display.
    const ms = now.getTime() + (timezoneOffsetSeconds ?? 0) * 1000;
    const local = new Date(ms);
    els.localTime.textContent = `Local time: ${local.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}`;
  } else if (els.localTime) {
    els.localTime.textContent = "Local time: —";
  }

  // Daily (today)
  const idx = 0;
  const minC = daily?.temperature_2m_min?.[idx];
  const maxC = daily?.temperature_2m_max?.[idx];

  els.minTemp.textContent = minC != null ? formatTemp(safeNum(minC)).replace(/°[CF]$/, "") + (unit === "c" ? "°C" : "°F") : "—";
  els.maxTemp.textContent = maxC != null ? formatTemp(safeNum(maxC)).replace(/°[CF]$/, "") + (unit === "c" ? "°C" : "°F") : "—";

  const humidity = safeNum(current?.relative_humidity_2m);
  els.humidity.textContent = humidity != null ? `${Math.round(humidity)}%` : "—";

  els.wind.textContent = convertWind(current?.wind_speed_10m);

  const feelsLike = safeNum(current?.apparent_temperature);
  els.feelsLike.textContent = feelsLike != null ? `${Math.round(unit === "c" ? feelsLike : feelsLike * 9/5 + 32)}°${unit === "c" ? "C" : "F"}` : "—";

  const clouds = safeNum(current?.cloud_cover);
  els.clouds.textContent = clouds != null ? `${Math.round(clouds)}%` : "—";

  const pressure = safeNum(current?.pressure_msl);
  els.pressure.textContent = pressure != null ? `${Math.round(pressure)} hPa` : "—";

  const precip = safeNum(current?.precipitation);
  els.precip.textContent = precip != null ? `${precip} mm` : "—";
}

let lastData = null;

async function geocodeCity(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("City not found.");
  const json = await res.json();
  if (!json.results || !json.results.length) throw new Error("City not found.");
  return json.results[0];
}

function buildForecastUrl({ latitude, longitude }) {
  // Request everything we can use for this UI
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,cloud_cover,pressure_msl,precipitation",
    daily: "temperature_2m_min,temperature_2m_max",
    timezone: "auto",
    models: "best_match",
    forecast_days: "1",
  });
  return `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
}

async function fetchWeather(city) {
  setError("");
  setStatus("Finding location...");
  setLoading(true);

  try {
    const geo = await geocodeCity(city);
    const forecastUrl = buildForecastUrl({ latitude: geo.latitude, longitude: geo.longitude });

    setStatus("Fetching weather...");
    const res = await fetch(forecastUrl);
    if (!res.ok) throw new Error("Weather fetch failed.");

    const forecastJson = await res.json();

    const merged = {
      ...forecastJson,
      latitude: geo.latitude,
      longitude: geo.longitude,
      name: geo.name,
    };

    lastData = merged;
    render(merged);
    setStatus("Done.");
  } catch (e) {
    setError(e?.message || "Something went wrong.");
    setStatus("");
    // Clear some fields
    els.temp.textContent = "—";
    els.condition.textContent = "—";
    els.conditionDesc.textContent = "—";
    els.weatherIcon.textContent = "⛅";
  } finally {
    setLoading(false);
  }
}

function reRenderFromLast() {
  if (!lastData) return;
  render(lastData);
}

function init() {
  updateUnitUI();

  els.unitBtn?.addEventListener("click", () => {
    unit = unit === "c" ? "f" : "c";
    updateUnitUI();
    reRenderFromLast();
  });

  els.searchForm?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const city = els.cityInput?.value?.trim();
    if (!city) return;
    fetchWeather(city);
  });

  // Optional: prefill status
  setStatus("Enter a city and press Get Weather.");
}

window.addEventListener("DOMContentLoaded", init);

