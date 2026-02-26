// ── API KEY ──
const API_KEY = '6e51f08e601f9d9e8f6eae72567a404c';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// ── WEATHER ICONS ──
const weatherIcons = {
  'Clear': '☀️',
  'Clouds': '☁️',
  'Rain': '🌧️',
  'Drizzle': '🌦️',
  'Thunderstorm': '⛈️',
  'Snow': '❄️',
  'Mist': '🌫️',
  'Smoke': '🌫️',
  'Haze': '🌫️',
  'Fog': '🌫️',
  'Dust': '🌪️',
  'Sand': '🌪️',
  'Tornado': '🌪️',
};

// ── WEATHER SUMMARIES ──
function getWeatherSummary(data) {
  const temp = Math.round(data.main.temp);
  const feels = Math.round(data.main.feels_like);
  const desc = data.weather[0].description;
  const humidity = data.main.humidity;
  const wind = Math.round(data.wind.speed * 3.6);
  const city = data.name;

  let tempDesc = temp >= 35 ? 'extremely hot' : temp >= 30 ? 'hot and sunny' : temp >= 25 ? 'warm' : temp >= 20 ? 'mild' : 'cool';
  let humidityDesc = humidity > 80 ? 'very humid' : humidity > 60 ? 'humid' : humidity > 40 ? 'moderate humidity' : 'dry';
  let windDesc = wind > 40 ? 'strong winds' : wind > 20 ? 'moderate breeze' : wind > 10 ? 'light breeze' : 'calm winds';

  return `${city} is currently experiencing ${desc} with ${tempDesc} temperatures at ${temp}°C. It feels like ${feels}°C outside with ${humidityDesc} (${humidity}%) and ${windDesc} at ${wind} km/h. ${temp > 30 ? '🥵 Stay hydrated and try to stay in the shade during peak hours.' : temp < 20 ? '🧥 It might be worth bringing a light jacket.' : '😊 Comfortable weather — a good day to be outside!'}`;
}

// ── WIND DIRECTION ──
function getWindDirection(deg) {
  const dirs = ['↑ N', '↗ NE', '→ E', '↘ SE', '↓ S', '↙ SW', '← W', '↖ NW'];
  return dirs[Math.round(deg / 45) % 8];
}

// ── VISIBILITY LABEL ──
function getVisibilityLabel(meters) {
  if (meters >= 10000) return 'Excellent';
  if (meters >= 5000) return 'Good';
  if (meters >= 2000) return 'Moderate';
  return 'Poor';
}

// ── PRESSURE LABEL ──
function getPressureLabel(hpa) {
  if (hpa > 1013) return 'High pressure';
  if (hpa === 1013) return 'Normal';
  return 'Low pressure';
}

// ── CARD BACKGROUND ──
function getCardBgClass(data) {
  const main = data.weather[0].main;
  const temp = data.main.temp;
  if (main === 'Thunderstorm') return 'thunderstorm';
  if (main === 'Rain' || main === 'Drizzle') return 'rain';
  if (main === 'Clouds') return 'clouds';
  if (main === 'Clear') return temp > 32 ? 'hot' : 'clear';
  return '';
}

// ── FORMAT TIME ──
function formatTime(unixTimestamp, timezoneOffset) {
  const date = new Date((unixTimestamp + timezoneOffset) * 1000);
  let hours = date.getUTCHours();
  let minutes = date.getUTCMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes}`;
}

// ── DOM ELEMENTS ──
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const cityBtns = document.querySelectorAll('.city-btn');
const weatherDisplay = document.getElementById('weatherDisplay');
const loading = document.getElementById('loading');
const errorBox = document.getElementById('errorBox');
const emptyState = document.getElementById('emptyState');

// ── FETCH WEATHER ──
async function getWeather(city) {
  showLoading();

  try {
    const response = await fetch(`${BASE_URL}?q=${city},NG&appid=${API_KEY}&units=metric`);
    if (!response.ok) throw new Error('City not found');
    const data = await response.json();
    displayWeather(data);
  } catch (error) {
    showError();
  }
}

// ── DISPLAY ──
function displayWeather(data) {
  hideLoading();
  hideError();
  emptyState.classList.add('hide');

  // Main info
  document.getElementById('cityName').textContent = data.name;
  document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°`;
  document.getElementById('feelsLike').textContent = `Feels like ${Math.round(data.main.feels_like)}°C`;
  document.getElementById('description').textContent = data.weather[0].description;
  document.getElementById('tempRange').textContent = `H: ${Math.round(data.main.temp_max)}° · L: ${Math.round(data.main.temp_min)}°`;

  // Icon
  const mainWeather = data.weather[0].main;
  document.getElementById('weatherIcon').textContent = weatherIcons[mainWeather] || '🌤️';

  // Card background
  const bg = document.getElementById('mainCardBg');
  bg.className = 'main-card-bg ' + getCardBgClass(data);

  // Date & time
  const now = new Date();
  const options = { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' };
  document.getElementById('dateTime').textContent = now.toLocaleDateString('en-NG', options);

  // Stats
  const humidity = data.main.humidity;
  document.getElementById('humidity').textContent = `${humidity}%`;
  document.getElementById('humidityBar').style.width = `${humidity}%`;
  document.getElementById('wind').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
  document.getElementById('windDir').textContent = getWindDirection(data.wind.deg || 0) + ` · ${data.wind.deg || 0}°`;
  document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
  document.getElementById('visLabel').textContent = getVisibilityLabel(data.visibility);
  document.getElementById('pressure').textContent = `${data.main.pressure}`;
  document.getElementById('pressureLabel').textContent = getPressureLabel(data.main.pressure);

  // Sunrise & sunset
  if (data.sys) {
    document.getElementById('sunrise').textContent = formatTime(data.sys.sunrise, data.timezone);
    document.getElementById('sunset').textContent = formatTime(data.sys.sunset, data.timezone);
  }

  // Summary
  document.getElementById('comfortText').textContent = getWeatherSummary(data);

  // Show display
  weatherDisplay.classList.add('show');
}

// ── HELPERS ──
function showLoading() {
  loading.classList.add('show');
  weatherDisplay.classList.remove('show');
  errorBox.classList.remove('show');
  emptyState.classList.add('hide');
}
function hideLoading() { loading.classList.remove('show'); }
function showError() {
  hideLoading();
  errorBox.classList.add('show');
  weatherDisplay.classList.remove('show');
}
function hideError() { errorBox.classList.remove('show'); }

// ── EVENTS ──
searchBtn.addEventListener('click', () => {
  const city = searchInput.value.trim();
  if (city) {
    getWeather(city);
    cityBtns.forEach(b => b.classList.remove('active'));
  }
});

searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const city = searchInput.value.trim();
    if (city) {
      getWeather(city);
      cityBtns.forEach(b => b.classList.remove('active'));
    }
  }
});

cityBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const city = btn.dataset.city;
    searchInput.value = city;
    getWeather(city);
    cityBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ── LOAD DEFAULT ──
window.addEventListener('load', () => {
  getWeather('Enugu');
  document.querySelector('[data-city="Enugu"]').classList.add('active');
});