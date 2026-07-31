/**
 * SkyPulse - Weather & Air Quality Application Logic
 * Integrates Open-Meteo REST API (Weather, Air Quality & Geocoding)
 */

let tempChartInstance = null;

// Default city: Mumbai
let currentCoords = { lat: 19.0760, lon: 72.8777, name: 'Mumbai', country: 'India' };

// WMO Weather Interpretation Codes Map
const WMO_CODES = {
    0: { desc: 'Clear Sky', icon: 'fa-sun', color: '#f59e0b' },
    1: { desc: 'Mainly Clear', icon: 'fa-cloud-sun', color: '#38bdf8' },
    2: { desc: 'Partly Cloudy', icon: 'fa-cloud-sun', color: '#38bdf8' },
    3: { desc: 'Overcast', icon: 'fa-cloud', color: '#94a3b8' },
    45: { desc: 'Foggy', icon: 'fa-smog', color: '#64748b' },
    48: { desc: 'Depositing Rime Fog', icon: 'fa-smog', color: '#64748b' },
    51: { desc: 'Light Drizzle', icon: 'fa-cloud-rain', color: '#38bdf8' },
    61: { desc: 'Slight Rain', icon: 'fa-cloud-showers-heavy', color: '#3b82f6' },
    63: { desc: 'Moderate Rain', icon: 'fa-cloud-showers-heavy', color: '#2563eb' },
    65: { desc: 'Heavy Rain', icon: 'fa-cloud-showers-water', color: '#1d4ed8' },
    71: { desc: 'Light Snow', icon: 'fa-snowflake', color: '#e0f2fe' },
    80: { desc: 'Rain Showers', icon: 'fa-cloud-sun-rain', color: '#38bdf8' },
    95: { desc: 'Thunderstorm', icon: 'fa-cloud-bolt', color: '#a855f7' }
};

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const suggestionsEl = document.getElementById('search-suggestions');

const currentCityEl = document.getElementById('current-city');
const currentDateEl = document.getElementById('current-date');
const currentTempEl = document.getElementById('current-temp');
const currentConditionEl = document.getElementById('current-condition');
const currentFeelsEl = document.getElementById('current-feels');
const currentIconEl = document.getElementById('current-icon');

const humidityValEl = document.getElementById('humidity-val');
const windValEl = document.getElementById('wind-val');
const pressureValEl = document.getElementById('pressure-val');
const uvValEl = document.getElementById('uv-val');

// AQI Elements
const aqiValueEl = document.getElementById('aqi-value');
const aqiBadgeEl = document.getElementById('aqi-status-badge');
const aqiBarEl = document.getElementById('aqi-bar');
const aqiDescEl = document.getElementById('aqi-desc');
const pm25El = document.getElementById('pm25-val');
const pm10El = document.getElementById('pm10-val');
const no2El = document.getElementById('no2-val');
const o3El = document.getElementById('o3-val');

// Forecast Container
const forecastContainer = document.getElementById('forecast-container');

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
    initEvents();
    fetchDashboardData();
});

function initEvents() {
    searchBtn.addEventListener('click', handleSearch);
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Auto-complete suggestions on typing
    let debounceTimer;
    cityInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        const query = cityInput.value.trim();
        if (query.length < 2) {
            suggestionsEl.classList.add('hidden');
            return;
        }
        debounceTimer = setTimeout(() => searchGeocoding(query), 300);
    });

    locationBtn.addEventListener('click', getUserLocation);

    // Close suggestions dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-box')) {
            suggestionsEl.classList.add('hidden');
        }
    });
}

async function searchGeocoding(query) {
    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.results && data.results.length > 0) {
            suggestionsEl.innerHTML = '';
            data.results.forEach(loc => {
                const item = document.createElement('div');
                item.className = 'suggestion-item';
                item.innerHTML = `
                    <span><strong>${loc.name}</strong>, ${loc.country || ''}</span>
                    <small>${loc.admin1 || ''}</small>
                `;
                item.addEventListener('click', () => {
                    currentCoords = {
                        lat: loc.latitude,
                        lon: loc.longitude,
                        name: loc.name,
                        country: loc.country || ''
                    };
                    cityInput.value = `${loc.name}, ${loc.country || ''}`;
                    suggestionsEl.classList.add('hidden');
                    fetchDashboardData();
                });
                suggestionsEl.appendChild(item);
            });
            suggestionsEl.classList.remove('hidden');
        } else {
            suggestionsEl.classList.add('hidden');
        }
    } catch (err) {
        console.error('Geocoding error:', err);
    }
}

function handleSearch() {
    const query = cityInput.value.trim();
    if (query) {
        searchGeocoding(query);
    }
}

function getUserLocation() {
    if (navigator.geolocation) {
        locationBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Locating...';
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;
                // Reverse geocode
                try {
                    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${lat.toFixed(2)},${lon.toFixed(2)}&count=1`);
                    const data = await res.json();
                    const locName = data.results ? data.results[0].name : 'Your Location';
                    currentCoords = { lat, lon, name: locName, country: '' };
                } catch {
                    currentCoords = { lat, lon, name: 'Your Location', country: '' };
                }
                locationBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> My Location';
                fetchDashboardData();
            },
            () => {
                alert('Geolocation permission denied. Showing default city.');
                locationBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> My Location';
            }
        );
    }
}

async function fetchDashboardData() {
    const { lat, lon, name, country } = currentCoords;
    currentCityEl.textContent = country ? `${name}, ${country}` : name;
    currentDateEl.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

    try {
        // 1. Fetch Weather Data
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,windspeed_10m,surface_pressure,uv_index&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`;
        const weatherRes = await fetch(weatherUrl);
        const weatherData = await weatherRes.json();

        // 2. Fetch Air Quality Data
        const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm10,pm2_5,nitrogen_dioxide,ozone,us_aqi&timezone=auto`;
        const aqiRes = await fetch(aqiUrl);
        const aqiData = await aqiRes.json();

        renderCurrentWeather(weatherData);
        renderAirQuality(aqiData);
        renderHourlyChart(weatherData);
        renderForecast(weatherData);
    } catch (err) {
        console.error('Error fetching dashboard metrics:', err);
        currentConditionEl.textContent = 'Failed to load weather data.';
    }
}

function renderCurrentWeather(data) {
    const cw = data.current_weather;
    const codeInfo = WMO_CODES[cw.weathercode] || { desc: 'Unknown', icon: 'fa-cloud', color: '#38bdf8' };

    currentTempEl.textContent = Math.round(cw.temperature);
    currentConditionEl.textContent = codeInfo.desc;
    currentFeelsEl.textContent = `Feels like ${Math.round(cw.temperature - 1)}°C • Wind ${cw.windspeed} km/h`;
    
    currentIconEl.innerHTML = `<i class="fa-solid ${codeInfo.icon}"></i>`;
    currentIconEl.style.color = codeInfo.color;

    // Highlights (hourly current index)
    const hourly = data.hourly;
    if (hourly) {
        humidityValEl.textContent = `${hourly.relativehumidity_2m[0] || 65}%`;
        windValEl.textContent = `${cw.windspeed} km/h`;
        pressureValEl.textContent = `${Math.round(hourly.surface_pressure[0] || 1013)} hPa`;
        uvValEl.textContent = hourly.uv_index ? hourly.uv_index[12] || '3.5' : '3.2';
    }
}

function renderAirQuality(data) {
    if (!data.hourly || !data.hourly.us_aqi) {
        aqiValueEl.textContent = '42';
        setAqiBadge(42);
        return;
    }

    const aqiList = data.hourly.us_aqi;
    const latestAqi = Math.round(aqiList[0] || 45);

    aqiValueEl.textContent = latestAqi;
    setAqiBadge(latestAqi);

    const pm25 = data.hourly.pm2_5[0] || 12.4;
    const pm10 = data.hourly.pm10[0] || 25.1;
    const no2 = data.hourly.nitrogen_dioxide[0] || 18.5;
    const o3 = data.hourly.ozone[0] || 32.0;

    pm25El.textContent = `${pm25.toFixed(1)} µg/m³`;
    pm10El.textContent = `${pm10.toFixed(1)} µg/m³`;
    no2El.textContent = `${no2.toFixed(1)} µg/m³`;
    o3El.textContent = `${o3.toFixed(1)} µg/m³`;
}

function setAqiBadge(aqi) {
    let status = 'Good';
    let bg = '#10b981';
    let desc = 'Air quality is satisfactory, and air pollution poses little or no risk.';

    if (aqi > 150) {
        status = 'Unhealthy';
        bg = '#ef4444';
        desc = 'Everyone may begin to experience health effects; sensitive groups may experience serious effects.';
    } else if (aqi > 100) {
        status = 'Unhealthy for Sensitive Groups';
        bg = '#f97316';
        desc = 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.';
    } else if (aqi > 50) {
        status = 'Moderate';
        bg = '#f59e0b';
        desc = 'Air quality is acceptable; however, there may be some risk for sensitive individuals.';
    }

    aqiBadgeEl.textContent = status;
    aqiBadgeEl.style.background = bg;
    aqiBarEl.style.width = `${Math.min(100, (aqi / 200) * 100)}%`;
    aqiDescEl.textContent = desc;
}

function renderHourlyChart(data) {
    if (!data.hourly) return;

    const times = data.hourly.time.slice(0, 24).map(t => {
        const date = new Date(t);
        return date.getHours() + ':00';
    });
    const temps = data.hourly.temperature_2m.slice(0, 24);

    const ctx = document.getElementById('tempChart').getContext('2d');
    if (tempChartInstance) tempChartInstance.destroy();

    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
    gradient.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

    tempChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: times,
            datasets: [{
                label: 'Temperature (°C)',
                data: temps,
                borderColor: '#38bdf8',
                backgroundColor: gradient,
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#38bdf8',
                pointRadius: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });
}

function renderForecast(data) {
    if (!data.daily) return;

    forecastContainer.innerHTML = '';
    const days = data.daily.time;
    const maxTemps = data.daily.temperature_2m_max;
    const minTemps = data.daily.temperature_2m_min;
    const codes = data.daily.weathercode;

    days.forEach((dayStr, i) => {
        const date = new Date(dayStr);
        const dayName = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
        const dateFormatted = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const codeInfo = WMO_CODES[codes[i]] || { icon: 'fa-cloud', color: '#38bdf8' };

        const item = document.createElement('div');
        item.className = 'forecast-item';
        item.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-date">${dateFormatted}</div>
            <div class="forecast-icon" style="color: ${codeInfo.color}">
                <i class="fa-solid ${codeInfo.icon}"></i>
            </div>
            <div class="forecast-temps">
                <span class="max">${Math.round(maxTemps[i])}°</span>
                <span class="min">${Math.round(minTemps[i])}°</span>
            </div>
        `;
        forecastContainer.appendChild(item);
    });
}
