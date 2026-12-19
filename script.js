
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const status = document.getElementById("status");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");
const forecastTitle = document.getElementById("forecastTitle");

// Weather conditions
const weatherCodes = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Cloudy",
    45: "Fog",
    48: "Fog",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Heavy Drizzle",
    61: "Light Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Light Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    77: "Snow Grains",
    80: "Rain Showers",
    81: "Moderate Showers",
    82: "Heavy Showers",
    85: "Snow Showers",
    86: "Heavy Snow Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Heavy Thunderstorm"
};

// Weather icons
function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code === 1 || code === 2) return "🌤️";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code >= 85 && code <= 86) return "❄️";
    if (code >= 95) return "⛈️";
    return "🌡️";
}

// Find city
async function findCity(name) {
    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
        encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City search service is unavailable.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude
    };
}

// Get weather information
async function getWeather(lat, lon) {
    const url =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + lat +
        "&longitude=" + lon +
        "&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m,apparent_temperature" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load weather information.");
    }

    return await response.json();
}

// Display current weather
function displayWeather(city, data) {
    const current = data.current;

    currentWeather.replaceChildren();

    const card = document.createElement("div");
    card.className = "current-card";

    const heading = document.createElement("h2");
    heading.textContent = city.name + ", " + city.country;

    const icon = document.createElement("p");
    icon.textContent = getWeatherIcon(current.weather_code);
    icon.style.fontSize = "50px";

    const temperature = document.createElement("p");
    temperature.className = "temperature";
    temperature.textContent =
        Math.round(current.temperature_2m) + "°C";

    const condition = document.createElement("p");
    condition.textContent =
        weatherCodes[current.weather_code] || "Unknown Weather";

    const feels = document.createElement("p");
    feels.textContent =
        "Feels Like: " +
        Math.round(current.apparent_temperature) + "°C";

    const details = document.createElement("div");
    details.className = "details";

    const humidity = document.createElement("p");
    humidity.textContent =
        "Humidity: " + current.relative_humidity_2m + "%";

    const wind = document.createElement("p");
    wind.textContent =
        "Wind Speed: " + current.wind_speed_10m + " km/h";

    details.append(humidity, wind);

    card.append(
        heading,
        icon,
        temperature,
        condition,
        feels,
        details
    );

    currentWeather.appendChild(card);

    displayForecast(data.daily);
}

// Display five-day forecast
function displayForecast(daily) {
    forecast.replaceChildren();
    forecastTitle.hidden = false;

    for (let i = 0; i < daily.time.length; i++) {
        const card = document.createElement("div");
        card.className = "day-card";

        const date = document.createElement("h3");
        date.textContent = new Date(
            daily.time[i] + "T12:00:00"
        ).toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short"
        });

        const icon = document.createElement("p");
        icon.textContent =
            getWeatherIcon(daily.weather_code[i]);

        icon.style.fontSize = "30px";

        const condition = document.createElement("p");
        condition.textContent =
            weatherCodes[daily.weather_code[i]] ||
            "Unknown Weather";

        const max = document.createElement("p");
        max.textContent =
            "Max: " +
            Math.round(daily.temperature_2m_max[i]) + "°C";

        const min = document.createElement("p");
        min.textContent =
            "Min: " +
            Math.round(daily.temperature_2m_min[i]) + "°C";

        card.append(date, icon, condition, max, min);

        forecast.appendChild(card);
    }
}

// Search button event
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        status.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;
    status.textContent = "Loading weather...";

    currentWeather.replaceChildren();
    forecast.replaceChildren();
    forecastTitle.hidden = true;

    try {
        const city = await findCity(cityName);

        const data = await getWeather(
            city.lat,
            city.lon
        );

        displayWeather(city, data);

        localStorage.setItem("lastCity", cityName);

        status.textContent = "Weather updated successfully!";

    } catch (error) {
        status.textContent =
            error instanceof TypeError
                ? "Network problem. Check your internet connection."
                : error.message;

    } finally {
        searchBtn.disabled = false;
    }
});

// Remember last searched city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    form.requestSubmit();
}
