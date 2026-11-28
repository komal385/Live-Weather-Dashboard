let cityInput = document.getElementById("cityInput");
let searchBtn = document.getElementById("searchBtn");
let errorMsg = document.getElementById("errorMsg");
let weatherCard = document.getElementById("weatherCard");
let forecastSection = document.getElementById("forecastSection");
let forecastGrid = document.getElementById("forecastGrid");

// Default city load on start
getWeather("New Delhi");

searchBtn.addEventListener("click", function () {
  handleSearch();
});

cityInput.addEventListener("keypress", function (event) {
  if (event.key === "Enter") {
    handleSearch();
  }
});

function handleSearch() {
  let city = cityInput.value.trim();
  if (city === "") {
    showError("Please enter a city name.");
    return;
  }
  getWeather(city);
}

async function getWeather(city) {
  errorMsg.textContent = "";

  try {
    // 1. City ka latitude aur longitude fetch karna
    let geoUrl = "https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(city) + "&count=1";
    let geoRes = await fetch(geoUrl);
    let geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      showError("City not found. Please check the spelling.");
      return;
    }

    let place = geoData.results[0];
    let lat = place.latitude;
    let lon = place.longitude;

    // 2. Current weather aur 5-day forecast fetch karna
    let weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5";
    let weatherRes = await fetch(weatherUrl);
    let weatherData = await weatherRes.json();

    displayWeather(place.name + ", " + place.country, weatherData);
  } catch (error) {
    showError("Something went wrong. Please check your internet connection.");
  }
}

function displayWeather(locationName, data) {
  let current = data.current_weather;
  let info = getWeatherDetails(current.weathercode);

  document.getElementById("cityName").textContent = locationName;
  document.getElementById("weatherIcon").textContent = info.icon;
  document.getElementById("temperature").textContent = current.temperature + "°C";
  document.getElementById("condition").textContent = info.text;
  document.getElementById("windSpeed").textContent = "Wind Speed: " + current.windspeed + " km/h";

  weatherCard.classList.remove("hidden");

  // 5-Day Forecast cards banana
  forecastGrid.innerHTML = "";
  let daily = data.daily;

  for (let i = 0; i < daily.time.length; i++) {
    let dayInfo = getWeatherDetails(daily.weathercode[i]);
    let card = document.createElement("div");
    card.classList.add("day-card");

    card.innerHTML =
      "<div><strong>" + daily.time[i].slice(5) + "</strong></div>" +
      "<div class='day-icon'>" + dayInfo.icon + "</div>" +
      "<div>" + daily.temperature_2m_max[i] + "° / " + daily.temperature_2m_min[i] + "°</div>";

    forecastGrid.appendChild(card);
  }

  forecastSection.classList.remove("hidden");
}

function showError(message) {
  errorMsg.textContent = message;
  weatherCard.classList.add("hidden");
  forecastSection.classList.add("hidden");
}

function getWeatherDetails(code) {
  if (code === 0) return { text: "Clear Sky", icon: "☀️" };
  if (code <= 3) return { text: "Partly Cloudy", icon: "⛅" };
  if (code <= 48) return { text: "Foggy", icon: "🌫️" };
  if (code <= 67) return { text: "Rainy", icon: "🌧️" };
  if (code <= 77) return { text: "Snow", icon: "❄️" };
  if (code <= 82) return { text: "Rain Showers", icon: "🌦️" };
  return { text: "Thunderstorm", icon: "⛈️" };
}