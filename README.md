# Wuod Atieno Weather

A responsive weather dashboard for current conditions and a detailed seven-day timeline: the previous three days, today, and the next three days. Each date includes its weather summary, high and low temperatures, precipitation chance and amount, peak wind, maximum UV index, and sunrise and sunset times.

## Run it

No build step or API key is needed. Open `index.html` in a browser, or serve this folder with any static web server. For example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Features

- Live city autocomplete with keyboard navigation and selectable matches for ambiguous city names.
- Search for a city using place-name lookup, with no account or API key.
- Optional browser geolocation with reverse-resolved place names and up to four recent locations saved locally in a separate, clearable history section.
- Celsius/Fahrenheit toggle that also converts wind and precipitation units without another weather request.
- Automatically refreshes the selected forecast every 15 seconds without reloading the app.
- Automatically hides the searched weather information after 20 seconds while keeping search and history controls available.
- Current temperature, feels-like temperature, condition, wind speed, humidity, precipitation, and today's maximum UV index.
- A weekday-labelled, image-led seven-card forecast with three recent days, today, and the next three days.
- Daily conditions, high and low temperatures with a comparative range bar, precipitation probability and total, maximum wind speed, maximum UV index, and sunrise and sunset.
- Observation time from the selected location's weather response, plus localized forecast dates.
- Responsive layout, keyboard-accessible search, loading feedback, and clear not-found and network error messages. New searches hide the previous forecast until fresh results load.

## Weather data

Place search uses the [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api). Current and daily weather uses the [Open-Meteo Forecast API](https://open-meteo.com/en/docs). The app requests `past_days=3` and `forecast_days=4`, returning three previous dates plus today and the next three. Historical daily values are archive data exposed through the forecast endpoint, and availability can vary by location and data coverage. Historical precipitation probabilities or other fields may be unavailable for some dates or locations.

The browser needs an internet connection to load weather data. Open-Meteo is used without an API key for this project; review its terms, fair-use limits, and attribution requirements before using the app commercially. City searches are sent to Open-Meteo from the browser. Device coordinates are resolved to a place name through OpenStreetMap's Nominatim service; its contributors are attributed on the page and its usage policy should be reviewed before commercial use. Recent places are stored in local browser storage and are not sent to a separate service. Browser location access is requested only when the location button is selected and requires permission. Recent-place history can be cleared from its own section.

## Project files

- `index.html` — page structure and metadata
- `style.css` — responsive dashboard styling
- `script.js` — city lookup, weather requests, and rendering
- `WeatherImages/` — weather conditions and city-card artwork
- `profile/` — Wuod Atieno logo and trademark image
- `RELEASE_NOTES.md` — release history and next-release template
