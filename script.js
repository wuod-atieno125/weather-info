const form = document.querySelector('#search-form');
const input = document.querySelector('#city');
const button = document.querySelector('#search-button');
const locationButton = document.querySelector('#location-button');
const message = document.querySelector('#message');
const view = document.querySelector('#weather-view');
const dayList = document.querySelector('#day-list');
const suggestionsList = document.querySelector('#city-suggestions');
const recentSection = document.querySelector('#recent-searches');
const recentList = document.querySelector('#recent-list');
const clearHistoryButton = document.querySelector('#clear-history');
const unitButtons = document.querySelectorAll('.unit-toggle button');
const weatherCodes = {
  0: ['Clear sky', '☀️'], 1: ['Mostly clear', '🌤️'], 2: ['Partly cloudy', '⛅'], 3: ['Overcast', '☁️'],
  45: ['Foggy', '🌫️'], 48: ['Icy fog', '🌫️'], 51: ['Light drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Heavy drizzle', '🌧️'],
  56: ['Freezing drizzle', '🌧️'], 57: ['Freezing drizzle', '🌧️'], 61: ['Light rain', '🌦️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'], 67: ['Heavy freezing rain', '🌧️'], 71: ['Light snow', '🌨️'], 73: ['Snow', '🌨️'], 75: ['Heavy snow', '❄️'], 77: ['Snow grains', '❄️'],
  80: ['Rain showers', '🌦️'], 81: ['Showers', '🌧️'], 82: ['Heavy showers', '🌧️'], 85: ['Snow showers', '🌨️'], 86: ['Heavy snow showers', '❄️'],
  95: ['Thunderstorm', '⛈️'], 96: ['Thunder & hail', '⛈️'], 99: ['Thunder & hail', '⛈️']
};
const weatherImages = {
  clear: 'WeatherImages/sunny.jpeg', partlyCloudy: 'WeatherImages/clearSky.jpeg', cloudy: 'WeatherImages/cloudy.jpeg',
  rain: 'WeatherImages/rainy.jpeg', thunder: 'WeatherImages/thunder.jpeg', wind: 'WeatherImages/windyImage.jpeg'
};
const recentStorageKey = 'daylight-recent-places';
let selectedUnit = 'c';
let currentPlace = null;
let currentForecast = null;
let isSearching = false;
let isRefreshing = false;
let activeSuggestion = -1;
let currentSuggestions = [];
let suggestionTimer;
let geocodeController;
let weatherDisplayTimer;
let recentPlaces = readRecentPlaces();

function getWeatherImage(code, windSpeed) {
  if (code >= 95) return weatherImages.thunder;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return weatherImages.rain;
  if (Number.isFinite(windSpeed) && windSpeed >= 40) return weatherImages.wind;
  if (code === 0 || code === 1) return weatherImages.clear;
  if (code === 2) return weatherImages.partlyCloudy;
  return weatherImages.cloudy;
}

document.querySelector('#year').textContent = new Date().getFullYear();
renderRecentPlaces();
window.setInterval(refreshCurrentForecast, 15000);

document.querySelectorAll('.city-template').forEach((template) => {
  template.addEventListener('click', () => {
    input.value = template.dataset.city;
    runSearch(input.value);
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  runSearch(input.value.trim());
});

input.addEventListener('input', () => {
  clearTimeout(suggestionTimer);
  message.classList.remove('error');
  const query = input.value.trim();
  if (query.length < 2) {
    closeSuggestions();
    setMessage(query ? 'Type at least two characters to find a city.' : 'Choose a city below, or search for any destination.');
    return;
  }
  setMessage('Finding matching cities…');
  suggestionTimer = setTimeout(() => loadSuggestions(query), 250);
});

input.addEventListener('keydown', (event) => {
  if (suggestionsList.hidden) return;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    activeSuggestion = activeSuggestion < 0
      ? direction === 1 ? 0 : currentSuggestions.length - 1
      : (activeSuggestion + direction + currentSuggestions.length) % currentSuggestions.length;
    updateActiveSuggestion();
  } else if (event.key === 'Enter' && activeSuggestion >= 0) {
    event.preventDefault();
    runSearch(currentSuggestions[activeSuggestion]);
  } else if (event.key === 'Escape') {
    closeSuggestions();
  }
});

document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.search-wrap')) closeSuggestions();
});

locationButton.addEventListener('click', useCurrentLocation);
clearHistoryButton.addEventListener('click', clearRecentPlaces);

unitButtons.forEach((unitButton) => {
  unitButton.addEventListener('click', () => {
    selectedUnit = unitButton.dataset.unit;
    unitButtons.forEach((buttonElement) => buttonElement.setAttribute('aria-pressed', String(buttonElement === unitButton)));
    if (currentPlace && currentForecast) renderWeather(currentPlace, currentForecast);
  });
});

async function runSearch(target) {
  if (isSearching) return;
  clearTimeout(suggestionTimer);
  clearTimeout(weatherDisplayTimer);
  geocodeController?.abort();
  startSearch();
  closeSuggestions();
  try {
    let place = target;
    if (typeof target === 'string') {
      const results = await findPlaces(target);
      if (results.length === 0) throw new Error('We couldn’t find that place. Try a nearby city or check the spelling.');
      if (results.length > 1) {
        showSuggestions(results);
        setMessage('Choose the matching city and region from the suggestions.');
        return;
      }
      [place] = results;
    }
    await loadForecast(place);
  } catch (error) {
    if (error.name !== 'AbortError') setMessage(error.message || 'Something went wrong. Please try again.', true);
  } finally {
    finishSearch();
  }
}

async function findPlaces(query, signal) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Could not reach the place search service. Please try again.');
  return (await response.json()).results || [];
}

async function loadSuggestions(query) {
  geocodeController?.abort();
  geocodeController = new AbortController();
  try {
    const results = await findPlaces(query, geocodeController.signal);
    if (input.value.trim() !== query) return;
    if (results.length) {
      showSuggestions(results);
      setMessage('Choose a matching place to load its forecast.');
    } else {
      closeSuggestions();
      setMessage('No matching places. Try another spelling.');
    }
  } catch (error) {
    if (error.name !== 'AbortError') setMessage('Live suggestions are unavailable. You can still submit your search.', true);
  }
}

function showSuggestions(places) {
  currentSuggestions = places;
  activeSuggestion = -1;
  suggestionsList.replaceChildren();
  places.forEach((place, index) => {
    const option = document.createElement('li');
    option.id = `city-option-${index}`;
    option.className = 'city-suggestion';
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', 'false');
    const name = document.createElement('span');
    name.className = 'suggestion-name';
    name.textContent = place.name;
    const details = document.createElement('span');
    details.className = 'suggestion-details';
    const region = [place.admin1, place.country].filter(Boolean).join(', ');
    details.textContent = region ? `· ${region}` : '';
    option.append(name, details);
    option.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      runSearch(place);
    });
    suggestionsList.append(option);
  });
  suggestionsList.hidden = places.length === 0;
  input.setAttribute('aria-expanded', String(places.length > 0));
}

function updateActiveSuggestion() {
  const options = suggestionsList.querySelectorAll('[role="option"]');
  options.forEach((option, index) => option.setAttribute('aria-selected', String(index === activeSuggestion)));
  if (activeSuggestion >= 0) {
    input.setAttribute('aria-activedescendant', `city-option-${activeSuggestion}`);
    options[activeSuggestion].scrollIntoView({ block: 'nearest' });
  }
}

function closeSuggestions() {
  suggestionsList.hidden = true;
  suggestionsList.replaceChildren();
  currentSuggestions = [];
  activeSuggestion = -1;
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
}

async function loadForecast(place, silent = false) {
  if (!silent) setMessage('Loading the latest forecast…');
  const params = new URLSearchParams({
    latitude: place.latitude, longitude: place.longitude, timezone: 'auto', past_days: '3', forecast_days: '4',
    temperature_unit: 'celsius', wind_speed_unit: 'kmh', precipitation_unit: 'mm',
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,uv_index_max,sunrise,sunset'
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!response.ok) throw new Error('Could not load this forecast. Please try again in a moment.');
  const forecast = await response.json();
  if (silent && (isSearching || currentPlace !== place)) return;
  currentPlace = place;
  currentForecast = forecast;
  if (!silent) input.value = placeLabel(place);
  renderWeather(place, currentForecast);
  if (!silent) {
    rememberPlace(place);
    setMessage('Forecast refreshed just now.');
    scheduleWeatherDisplayHide();
  }
}

function scheduleWeatherDisplayHide() {
  clearTimeout(weatherDisplayTimer);
  weatherDisplayTimer = setTimeout(() => {
    view.hidden = true;
    dayList.replaceChildren();
    currentPlace = null;
    currentForecast = null;
  }, 20000);
}

async function refreshCurrentForecast() {
  if (!currentPlace || isSearching || isRefreshing) return;
  isRefreshing = true;
  try {
    await loadForecast(currentPlace, true);
  } catch {
    // Keep the last successful forecast visible if a background refresh fails.
  } finally {
    isRefreshing = false;
  }
}

function startSearch() {
  isSearching = true;
  view.hidden = true;
  view.setAttribute('aria-busy', 'true');
  button.disabled = true;
  locationButton.disabled = true;
  button.innerHTML = '<span>Finding…</span><span aria-hidden="true">↻</span>';
  setMessage('Searching for your forecast…');
}

function finishSearch() {
  isSearching = false;
  view.removeAttribute('aria-busy');
  button.disabled = false;
  locationButton.disabled = false;
  button.innerHTML = '<span>Show forecast</span><span aria-hidden="true">→</span>';
}

function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

function useCurrentLocation() {
  if (!navigator.geolocation) {
    setMessage('Location lookup is not available in this browser.', true);
    return;
  }
  if (isSearching) return;
  startSearch();
  navigator.geolocation.getCurrentPosition(async ({ coords }) => {
    try {
      const location = await reverseGeocode(coords.latitude, coords.longitude).catch(() => null);
      await loadForecast({
        name: location?.name || 'Nearby location',
        admin1: location?.admin1,
        country: location?.country,
        latitude: coords.latitude,
        longitude: coords.longitude
      });
    } catch (error) {
      setMessage(error.message || 'Could not load weather for your location.', true);
    } finally {
      finishSearch();
    }
  }, (error) => {
    setMessage(error.code === error.PERMISSION_DENIED ? 'Allow location access to use this feature.' : 'Could not determine your location. Try searching for a city.', true);
    finishSearch();
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
}

async function reverseGeocode(latitude, longitude) {
  const params = new URLSearchParams({ format: 'jsonv2', lat: latitude, lon: longitude, zoom: 10, addressdetails: 1 });
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`);
  if (!response.ok) throw new Error('Could not resolve the location name.');
  const result = await response.json();
  const address = result.address || {};
  const name = address.city || address.town || address.village || address.municipality || address.county || result.name;
  if (!name) throw new Error('Could not resolve the location name.');
  return { name, admin1: address.state || address.region, country: address.country };
}

function placeLabel(place) {
  return [place.name, place.admin1, place.country].filter((part, index, all) => part && all.indexOf(part) === index).join(', ');
}

function readRecentPlaces() {
  try {
    const savedPlaces = JSON.parse(localStorage.getItem(recentStorageKey) || '[]');
    if (!Array.isArray(savedPlaces)) return [];
    const validPlaces = savedPlaces.filter((place) => place && place.name && place.name !== 'Your location' && Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
    if (validPlaces.length !== savedPlaces.length) localStorage.setItem(recentStorageKey, JSON.stringify(validPlaces));
    return validPlaces;
  } catch {
    return [];
  }
}

function rememberPlace(place) {
  const savedPlace = { name: place.name, admin1: place.admin1 || '', country: place.country || '', latitude: place.latitude, longitude: place.longitude };
  recentPlaces = [savedPlace, ...recentPlaces.filter((recent) => recent.latitude !== savedPlace.latitude || recent.longitude !== savedPlace.longitude)].slice(0, 4);
  try {
    localStorage.setItem(recentStorageKey, JSON.stringify(recentPlaces));
  } catch {
    // Recent searches remain available for this page session when storage is disabled.
  }
  renderRecentPlaces();
}

function clearRecentPlaces() {
  recentPlaces = [];
  try {
    localStorage.removeItem(recentStorageKey);
  } catch {
    // Keep the in-memory history cleared if storage is unavailable.
  }
  renderRecentPlaces();
}

function renderRecentPlaces() {
  recentList.replaceChildren();
  recentPlaces.forEach((place) => {
    const recentButton = document.createElement('button');
    recentButton.type = 'button';
    recentButton.className = 'recent-place';
    recentButton.textContent = placeLabel(place);
    recentButton.addEventListener('click', () => runSearch(place));
    recentList.append(recentButton);
  });
  recentSection.hidden = recentPlaces.length === 0;
}

function renderWeather(place, data) {
  const now = data.current;
  const currentInfo = weatherCodes[now.weather_code] || ['Changing skies', '🌤️'];
  document.querySelector('#current-image').src = getWeatherImage(now.weather_code, now.wind_speed_10m);
  document.querySelector('#place').textContent = placeLabel(place);
  const observationDate = now.time?.slice(0, 10) || data.daily.time[3];
  const observationDay = new Intl.DateTimeFormat(undefined, { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${observationDate}T12:00:00Z`));
  const observationClock = now.time?.slice(11, 16);
  document.querySelector('#local-time').textContent = `Local observation · ${observationDay}${observationClock ? `, ${observationClock}` : ''}`;
  document.querySelector('#temperature').textContent = formatTemperature(now.temperature_2m);
  document.querySelector('#condition').textContent = currentInfo[0];
  document.querySelector('#current-symbol').textContent = currentInfo[1];
  document.querySelector('#feels-like').textContent = formatTemperature(now.apparent_temperature);
  document.querySelector('#wind').textContent = formatWind(now.wind_speed_10m);
  document.querySelector('#humidity').textContent = `${now.relative_humidity_2m}%`;
  document.querySelector('#rain').textContent = formatPrecipitation(now.precipitation);
  document.querySelector('#uv').textContent = data.daily.uv_index_max[3] ?? '—';

  const daily = data.daily;
  dayList.replaceChildren();
  const allTemperatures = [...daily.temperature_2m_min, ...daily.temperature_2m_max].filter(Number.isFinite);
  const temperatureFloor = Math.min(...allTemperatures);
  const temperatureSpan = Math.max(1, Math.max(...allTemperatures) - temperatureFloor);
  daily.time.forEach((date, index) => {
    const dayDate = new Date(`${date}T12:00:00Z`);
    const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'long', timeZone: 'UTC' }).format(dayDate);
    const relativeLabels = ['3 days ago', '2 days ago', 'Yesterday', 'Today', 'Tomorrow', 'In 2 days', 'In 3 days'];
    const relativeLabel = relativeLabels[index] || '';
    const [description, icon] = weatherCodes[daily.weather_code[index]] || ['Changing skies', '🌤️'];
    const code = daily.weather_code[index];
    const windSpeedValue = daily.wind_speed_10m_max[index];
    const image = getWeatherImage(code, windSpeedValue);
    const low = daily.temperature_2m_min[index];
    const high = daily.temperature_2m_max[index];
    const rangeStart = ((low - temperatureFloor) / temperatureSpan) * 100;
    const rangeWidth = Math.max(4, ((high - low) / temperatureSpan) * 100);
    const uv = daily.uv_index_max[index];
    const uvLabel = uv < 3 ? 'Low' : uv < 6 ? 'Moderate' : uv < 8 ? 'High' : uv < 11 ? 'Very high' : 'Extreme';
    const sunrise = daily.sunrise[index]?.split('T')[1]?.slice(0, 5) || '—';
    const sunset = daily.sunset[index]?.split('T')[1]?.slice(0, 5) || '—';
    const card = document.createElement('article');
    card.className = `day-card${index === 3 ? ' today' : ''}`;
    card.setAttribute('aria-label', `${weekday}, ${description}, high ${formatTemperature(high)}, low ${formatTemperature(low)}`);
    const rainChance = Number.isFinite(daily.precipitation_probability_max[index]) ? `${daily.precipitation_probability_max[index]}%` : '—';
    const rainAmount = formatPrecipitation(daily.precipitation_sum[index]);
    const windSpeed = formatWind(daily.wind_speed_10m_max[index]);
    const dateLabel = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(dayDate);
    card.innerHTML = `<div class="day-art"><img src="${image}" alt="" loading="lazy"><div class="day-overlay"><div class="day-overlay-heading"><div><h3>${weekday}</h3><p>${dateLabel}</p></div><span class="day-period">${relativeLabel}</span></div><div class="day-condition"><span aria-hidden="true">${icon}</span> ${description}</div><div class="day-temperature"><div class="temp-values"><strong>${formatTemperature(high)}</strong><span>${formatTemperature(low)}</span></div><span class="temp-track" aria-label="Low ${formatTemperature(low)}, high ${formatTemperature(high)}"><span style="left:${rangeStart}%;width:${rangeWidth}%"></span></span></div><div class="day-details"><span><small>RAIN</small><strong>${rainChance} · ${rainAmount}</strong></span><span><small>WIND</small><strong>${windSpeed}</strong></span><span><small>UV MAX</small><strong>${Number.isFinite(uv) ? `${uv.toFixed(1)} · ${uvLabel}` : '—'}</strong></span><span><small>SUNRISE · SUNSET</small><strong>${sunrise} · ${sunset}</strong></span></div></div></div>`;
    dayList.append(card);
  });
  view.hidden = false;
}

function formatTemperature(celsius) {
  if (!Number.isFinite(celsius)) return '—';
  const value = selectedUnit === 'f' ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(value)}°${selectedUnit.toUpperCase()}`;
}

function formatWind(kilometersPerHour) {
  if (!Number.isFinite(kilometersPerHour)) return '—';
  if (selectedUnit === 'f') return `${Math.round(kilometersPerHour * 0.621371)} mph`;
  return `${Math.round(kilometersPerHour)} km/h`;
}

function formatPrecipitation(millimeters) {
  if (!Number.isFinite(millimeters)) return '—';
  if (selectedUnit === 'f') return `${(millimeters * 0.0393701).toFixed(2)} in`;
  return `${millimeters.toFixed(1)} mm`;
}
