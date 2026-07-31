# SkyPulse 🌤️ - Weather & Air Quality Analytics Dashboard

![Build](https://img.shields.io/badge/build-passing-brightgreen.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=flat&logo=chartdotjs&logoColor=white)

SkyPulse is a real-time **Weather & Air Quality Analytics Dashboard** built using Vanilla JavaScript and Open-Meteo REST APIs. It provides global city search, 24-hour temperature trend visualizations, 7-day weather forecasts, and key air quality metrics (AQI, PM2.5, PM10, NO₂, O₃).

---

## Features

- 🌍 **Global City Search**: Live geocoding search for cities worldwide with instant auto-suggestions.
- 💨 **Air Quality Index (AQI)**: Real-time AQI computation with pollutant concentrations (PM2.5, PM10, NO₂, Ozone).
- 📈 **24-Hour Temperature Graph**: Interactive smooth line chart powered by Chart.js.
- 📅 **7-Day Forecast**: Weather predictions with high/low temperatures and dynamic weather condition icons.
- 📍 **Browser Geolocation**: 1-click location detection via HTML5 Geolocation API.
- 🎨 **Glassmorphism Dark Theme**: Sleek UI with modern responsive grid layouts.

---

## Tech Stack & APIs

- **Frontend**: HTML5, Vanilla CSS3, JavaScript (ES6+ `async/await`, `fetch` API)
- **Visualization**: [Chart.js](https://www.chartjs.org/)
- **APIs**:
  - [Open-Meteo Weather API](https://open-meteo.com/) for real-time and forecast weather data.
  - [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) for pollutant measurements.
  - [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) for location search.

---

## How to Run

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Surajaybhaye10/weather-air-quality-dashboard.git
   cd weather-air-quality-dashboard
   ```

2. **Open in Browser**:
   - Double click `index.html` or launch using VS Code Live Server.

---

## License

Distributed under the MIT License.
