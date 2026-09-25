const cityInput = document.getElementById('city');
const cityLabel = document.getElementById('city-name');
const errorMessage = document.getElementById('error');
const weatherIcon = document.getElementById('weather');
const temperature = document.getElementById('temp');
const wind = document.getElementById('wind');
const humidity = document.getElementById('humid');
const weatherDetails = document.querySelector('.other-details');
const weatherPanel = document.querySelector('.wpattern');
const emptyState = document.querySelector('.empty-state');
const searchButton = document.querySelector('.search-area button');
const year = document.querySelector('footer small');
let reloadTimer;

if (year) year.textContent = new Date().getFullYear();

const apiKey = '8ea2a3b075e22a44208d685fc64148ef';

async function getWeather() {
    const cityName = cityInput.value.trim();
    if (!cityName) {
        errorMessage.textContent = 'Type a city name to see its forecast.';
        cityInput.focus();
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = 'Loading…';
    errorMessage.textContent = '';

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&appid=${apiKey}&units=metric`;
        const response = await fetch(url);
        if (!response.ok) {
            if (response.status === 404) throw new Error('We couldn’t find that city. Check the spelling and try again.');
            throw new Error('Weather is unavailable right now. Please try again.');
        }
        updateWeather(await response.json());
        errorMessage.textContent = 'Forecast will refresh in 15 seconds.';
        clearTimeout(reloadTimer);
        reloadTimer = setTimeout(() => window.location.reload(), 15000);
    } catch (error) {
        errorMessage.textContent = error.message || 'Weather is unavailable right now. Please try again.';
    } finally {
        searchButton.disabled = false;
        searchButton.textContent = 'Search';
    }
}

function updateWeather(data) {
    const condition = data.weather?.[0];
    if (!condition || !data.main || !data.wind) {
        errorMessage.textContent = 'Weather data was incomplete. Please try again.';
        return;
    }

    cityLabel.textContent = data.name;
    temperature.textContent = `${Math.round(data.main.temp)}°C`;
    wind.textContent = `${data.wind.speed} m/s`;
    humidity.textContent = `${data.main.humidity}%`;
    const image = getWeatherImage(condition, data.wind.speed);
    weatherIcon.src = image.src;
    weatherIcon.alt = image.alt;
    weatherPanel.classList.add('visible');
    weatherDetails.classList.add('visible');
    emptyState.hidden = true;
}

function getWeatherImage(condition, windSpeed) {
    const main = condition.main.toLowerCase();
    if (main === 'thunderstorm') return { src: 'thunder.jpeg', alt: 'Thunderstorm' };
    if (main === 'rain' || main === 'drizzle') return { src: 'rainy.jpeg', alt: 'Rainy weather' };
    if (['clouds', 'mist', 'smoke', 'haze', 'dust', 'fog', 'sand', 'ash', 'squall', 'tornado'].includes(main)) {
        return { src: 'cloudy.jpeg', alt: 'Cloudy weather' };
    }
    if (main === 'clear') {
        return condition.icon?.endsWith('n')
            ? { src: 'clearSky.jpeg', alt: 'Clear night sky' }
            : { src: 'sunny.jpeg', alt: 'Sunny weather' };
    }
    if (windSpeed >= 10) return { src: 'windy.jpeg', alt: 'Windy weather' };
    return { src: 'clearSky.jpeg', alt: condition.description };
}

searchButton.addEventListener('click', getWeather);
cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') getWeather();
});
