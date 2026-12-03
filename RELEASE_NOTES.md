# Wuod Atieno Weather - Release Notes

## Unreleased / Release Candidate

**Release date:** 2026-12-03

### Summary

This update turns the weather app into a more complete, branded dashboard with live place search, location support, responsive forecast cards, improved history management, and 15-second in-place forecast refreshes.

### Added

- Live city autocomplete using the Open-Meteo Geocoding API.
- Clickable place suggestions with region and country context.
- Keyboard autocomplete controls for Arrow Up, Arrow Down, Enter, and Escape.
- Browser geolocation support.
- Reverse location naming through OpenStreetMap Nominatim.
- Up to four recent searches stored in browser local storage.
- Separate recent-search section with a clear-history action.
- Celsius and Fahrenheit display mode.
- Fahrenheit conversion for wind and precipitation data.
- Automatic forecast refresh every 15 seconds without reloading the page.
- Automatic display timeout that hides searched weather information after 20 seconds.
- Wuod Atieno branding in the header and footer.
- Wuod Atieno logo in the top bar and footer.
- Large, centered trademark watermark over the app background.
- Responsive seven-day forecast cards with weekday labels and local artwork.
- Detailed forecast information, including rain, wind, UV, sunrise, sunset, and temperature ranges.
- Loading, no-result, network-error, and stale-result protection during searches.

### Changed

- Rebuilt the weather dashboard into an image-led, layered visual layout.
- Replaced the compact row forecast with weekday-based forecast cards.
- Moved current conditions onto a full-width weather image hero.
- Removed unnecessary promotional copy while preserving useful status and attribution text.
- Reduced and restyled search and utility buttons for a cleaner interface.
- Added translucent surfaces, outer shadows, and inset edge highlights across major containers.
- Changed the search stage from a solid blue panel to a transparent surface over the app background.
- Changed the current-weather and forecast overlays to softer charcoal-green tones.
- Restyled the history section as a dedicated panel with vertically arranged recent searches.
- Added a gray 1.5px bottom border to the header and corresponding spacing before the search section.
- Added a full-width footer with a 1.5px top border only.
- Organized weather artwork under `WeatherImages/`.
- Organized branding assets under `profile/`.
- Updated weather artwork references and page metadata for the Wuod Atieno brand.

### Asset Migration

The previous root-level weather images are now stored in `WeatherImages/`:

- `clearSky.jpeg`
- `cloudy.jpeg`
- `humidity.jpeg`
- `rainy.jpeg`
- `sunny.jpeg`
- `thunder.jpeg`
- `windy.jpeg`
- `windyImage.jpeg`
- `WeatherBg.jpeg`

Brand assets are stored in `profile/`:

- `Logo.jpeg`
- `logo.jpeg`

The app uses `profile/Logo.jpeg` for the header, footer, and watermark.

### Fixed

- Prevented stale forecast data from remaining visible during a failed or loading search.
- Prevented the app from silently choosing the first geocoding result when several matches exist.
- Added missing-value handling instead of displaying unavailable rain or wind values as zero.
- Kept logo and footer details above the central trademark watermark.
- Kept recent search history usable after page reload through local storage validation.
- Removed obsolete generic “Your location” history entries during history loading.
- Added responsive single-column behavior for small screens.
- Removed horizontal overflow from the app layout.

### Data and Attribution

- Weather search and forecasts use Open-Meteo APIs.
- Device-location names use OpenStreetMap Nominatim.
- Open-Meteo and OpenStreetMap attribution links remain visible in the interface.

### Validation

- JavaScript syntax checked with `node --check script.js`.
- HTML, CSS, and JavaScript checked with the VS Code editor diagnostics.
- Live search, geolocation, unit conversion, history clearing, 15-second refresh, and 20-second weather-display timeout tested with mocked browser responses.
- Responsive desktop and mobile layouts checked for overflow.

---

## Next Release Template

### [Version] - [Release Date]

**Release name:**

**Release summary:**

### Added

- 

### Changed

- 

### Fixed

- 

### Removed

- 

### Assets and Data

- 

### Known Issues

- 

### Validation

- 

### Deployment Notes

- 
