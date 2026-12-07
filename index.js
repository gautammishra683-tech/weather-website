// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#city-input");

const cityName = document.querySelector("#city-name");
const weatherCondition = document.querySelector("#weather-condition");
const weatherIcon = document.querySelector("#weather-icon");
const temperature = document.querySelector("#temperature");

const humidity = document.querySelector("#humidity");
const windSpeed = document.querySelector("#wind-speed");

const feelsLike = document.querySelector("#feels-like");
const visibility = document.querySelector("#visibility");
const pressure = document.querySelector("#pressure");
const sunrise = document.querySelector("#sunrise");
const sunset = document.querySelector("#sunset");

const hourlyCards = document.querySelectorAll(".hourly-card");
const tenDayContainer = document.querySelector("#ten-day-forecast");

const monthlyCards = document.querySelectorAll(".week-card");
const monthlySummary = document.querySelectorAll(".summary-card h3");

const aqiScore = document.querySelector(".aqi-score");
const aqiStatus = document.querySelector("#aqi-status");
const aqiDescription = document.querySelector("#aqi-description");

const pm25Value = document.querySelector("#pm25-value");
const pm10Value = document.querySelector("#pm10-value");
const no2Value = document.querySelector("#no2-value");
const o3Value = document.querySelector("#o3-value");


// ==========================================
// 2. WEATHER ICON FUNCTION
// ==========================================

function getWeatherIcon(code, isDay = 1) {

    if (isDay === 0) {
        if (code === 0 || code === 1) return "images/full-moon.png";
        if (code === 2) return "images/partly-cloudy.png";
    }

    if (code === 0 || code === 1) {
        return "images/sunny.png";
    }

    if (code === 2) {
        return "images/icons8-partly-cloudy-512.png";
    }

    if (code === 3 || code === 45 || code === 48) {
        return "images/icons8-cloudy-512.png";
    }

    if (code >= 51 && code <= 67) {
        return "images/icons8-rainy-512.png";
    }

    if (code >= 71 && code <= 86) {
        return "images/icons8-cloudy-512.png";
    }

    if (code >= 95) {
        return "images/icons8-thunderstorm-512.png";
    }

    return "images/icons8-cloudy-512.png";
}


// ==========================================
// 3. WEATHER DESCRIPTION FUNCTION
// ==========================================

function getWeatherDescription(code) {

    if (code === 0) return "Clear Sky";
    if (code === 1) return "Mainly Clear";
    if (code === 2) return "Partly Cloudy";
    if (code === 3) return "Overcast";

    if (code === 45 || code === 48) return "Foggy";

    if (code >= 51 && code <= 57) return "Drizzle";

    if (code >= 61 && code <= 67) return "Rain";

    if (code >= 71 && code <= 77) return "Snow";

    if (code >= 80 && code <= 82) return "Rain Showers";

    if (code >= 85 && code <= 86) return "Snow Showers";

    if (code >= 95) return "Thunderstorm";

    return "Unknown";
}


// ==========================================
// 4. GET CITY COORDINATES
// ==========================================

async function getCityCoordinates(city) {

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City search failed");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found");
    }

    const location = data.results[0];

    return {
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude
    };
}


// ==========================================
// 5. GET WEATHER DATA
// ==========================================

async function getWeatherData(location) {

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,visibility,surface_pressure&hourly=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum&timezone=auto&forecast_days=16`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Weather data could not be loaded");
    }

    return await response.json();
}


// ==========================================
// 6. DISPLAY CURRENT WEATHER
// ==========================================

function displayCurrentWeather(data, locationName) {

    cityName.textContent = locationName;

    weatherCondition.textContent =
        getWeatherDescription(data.current.weather_code);

    updateTemperatureIcon(data.current.temperature_2m);
   

    temperature.textContent =
        `Temperature: ${Math.round(data.current.temperature_2m)}°C`;

    humidity.textContent =
        `Humidity: ${data.current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `Wind Speed: ${data.current.wind_speed_10m} km/h`;

    feelsLike.textContent =
        `Feels Like: ${Math.round(data.current.apparent_temperature)}°C`;

    visibility.textContent =
        `Visibility: ${(data.current.visibility / 1000).toFixed(1)} km`;

    pressure.textContent =
        `Atmospheric Pressure: ${Math.round(data.current.surface_pressure)} hPa`;

    sunrise.textContent =
        `Sunrise: ${data.daily.sunrise[0].slice(-5)}`;

    sunset.textContent =
        `Sunset: ${data.daily.sunset[0].slice(-5)}`;
}


// ==========================================
// 7. DISPLAY HOURLY FORECAST
// ==========================================

function displayHourlyForecast(hourlyData) {

    const currentTime = new Date();

    let startIndex = hourlyData.time.findIndex(time => {
        return new Date(time).getTime() >= currentTime.getTime();
    });

    if (startIndex === -1) startIndex = 0;

    hourlyCards.forEach((card, index) => {

        const dataIndex = startIndex + index;

        if (dataIndex >= hourlyData.time.length) return;

        const time = new Date(hourlyData.time[dataIndex]);

        const hour = time.toLocaleTimeString("en-US", {
            hour: "numeric",
            hour12: true
        });

        const code = hourlyData.weather_code[dataIndex];
        const isDay = hourlyData.is_day[dataIndex];

        card.querySelector(".hourly-time").textContent =
            index === 0 ? "Now" : hour;

        card.querySelector(".hourly-icon").src =
            getWeatherIcon(code, isDay);

        card.querySelector(".hourly-temp").textContent =
            `${Math.round(hourlyData.temperature_2m[dataIndex])}°C`;

        card.querySelector(".hourly-condition").textContent =
            getWeatherDescription(code);
    });
}


// ==========================================
// 8. DISPLAY 10-DAY FORECAST
// ==========================================

function displayTenDayForecast(dailyData) {

    tenDayContainer.innerHTML = "";

    const days = Math.min(10, dailyData.time.length);

    for (let i = 0; i < days; i++) {

        const date = new Date(dailyData.time[i] + "T12:00:00");

        const day = i === 0
            ? "Today"
            : date.toLocaleDateString("en-US", {
                weekday: "long"
            });

        const code = dailyData.weather_code[i];

        const card = document.createElement("div");

        card.className = "day-card";

        card.innerHTML = `
            <p class="day-name">${day}</p>

            <img
                src="${getWeatherIcon(code, 1)}"
                class="day-icon"
                alt="Weather"
            >

            <p class="day-condition">
                ${getWeatherDescription(code)}
            </p>

            <div class="day-temperatures">
                <span class="day-high">
                    ${Math.round(dailyData.temperature_2m_max[i])}°
                </span>

                <span class="day-low">
                    ${Math.round(dailyData.temperature_2m_min[i])}°
                </span>
            </div>
        `;

        tenDayContainer.appendChild(card);
    }
}


// ==========================================
// 9. DISPLAY MONTHLY WEEKLY OVERVIEW
// ==========================================

function displayMonthlyForecast(dailyData) {

    const weekCount = monthlyCards.length;

    const weekData = [];

    for (let week = 0; week < weekCount; week++) {

        const start = week * 4;
        const end = Math.min(start + 4, dailyData.time.length);

        if (start >= end) break;

        let maxTemps = [];
        let minTemps = [];
        let weatherCodes = [];

        for (let i = start; i < end; i++) {

            maxTemps.push(dailyData.temperature_2m_max[i]);
            minTemps.push(dailyData.temperature_2m_min[i]);
            weatherCodes.push(dailyData.weather_code[i]);
        }

        const averageCode =
            weatherCodes[Math.floor(weatherCodes.length / 2)];

        const highest = Math.round(Math.max(...maxTemps));
        const lowest = Math.round(Math.min(...minTemps));

        weekData.push({
            highest,
            lowest,
            code: averageCode
        });

        const card = monthlyCards[week];

        card.querySelector("h4").textContent =
            `Week ${week + 1}`;

        card.querySelector(".week-info p").textContent =
            getWeatherDescription(averageCode);

        card.querySelector(".week-icon").src =
            getWeatherIcon(averageCode, 1);

        card.querySelector(".week-high").textContent =
            `${highest}°`;

        card.querySelector(".week-low").textContent =
            `${lowest}°`;
    }

    // Update monthly summary using available forecast days

    if (weekData.length > 0) {

        const averageMax = Math.round(
            weekData.reduce((sum, week) => sum + week.highest, 0)
            / weekData.length
        );

        const totalRain = dailyData.precipitation_sum
            .slice(0, Math.min(16, dailyData.time.length))
            .reduce((sum, value) => sum + value, 0);

        const sunnyDays = dailyData.weather_code
            .slice(0, 16)
            .filter(code => code === 0 || code === 1).length;

        monthlySummary[0].textContent = `${averageMax}°C`;
        monthlySummary[1].textContent = `${totalRain.toFixed(1)} mm`;
        monthlySummary[2].textContent = `${sunnyDays} Days`;

        monthlySummary[0].nextElementSibling.textContent =
            "Average daily high";

        monthlySummary[1].nextElementSibling.textContent =
            "Forecast period total";

        monthlySummary[2].nextElementSibling.textContent =
            "In available forecast";
    }
}


// ==========================================
// 10. GET AIR QUALITY DATA
// ==========================================

async function getAirQuality(location) {

    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.latitude}&longitude=${location.longitude}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Air quality data unavailable");
    }

    const data = await response.json();

    displayAirQuality(data.current);
}


// ==========================================
// 11. DISPLAY AIR QUALITY
// ==========================================

function displayAirQuality(data) {

    const aqi = Math.round(data.us_aqi);

    aqiScore.textContent = aqi;

    if (aqi <= 50) {

        aqiStatus.textContent = "Good";

        aqiDescription.textContent =
            "Air quality is good. Outdoor activities are generally suitable.";

    } else if (aqi <= 100) {

        aqiStatus.textContent = "Moderate";

        aqiDescription.textContent =
            "Air quality is acceptable. Sensitive people should take care.";

    } else if (aqi <= 150) {

        aqiStatus.textContent = "Unhealthy for Sensitive Groups";

        aqiDescription.textContent =
            "Sensitive individuals may experience health effects.";

    } else if (aqi <= 200) {

        aqiStatus.textContent = "Unhealthy";

        aqiDescription.textContent =
            "Everyone may begin to experience health effects.";

    } else if (aqi <= 300) {

        aqiStatus.textContent = "Very Unhealthy";

        aqiDescription.textContent =
            "Health alert. Reduce prolonged outdoor activities.";

    } else {

        aqiStatus.textContent = "Hazardous";

        aqiDescription.textContent =
            "Health warning. Avoid outdoor exposure where possible.";
    }

    pm25Value.innerHTML = `${data.pm2_5.toFixed(1)} <span>µg/m³</span>`;
    pm10Value.innerHTML = `${data.pm10.toFixed(1)} <span>µg/m³</span>`;
    no2Value.innerHTML = `${data.nitrogen_dioxide.toFixed(1)} <span>µg/m³</span>`;
    o3Value.innerHTML = `${data.ozone.toFixed(1)} <span>µg/m³</span>`;
}


// ==========================================
// 12. MAIN SEARCH FUNCTION
// ==========================================

async function searchWeather(city) {

    try {

        if (!city) {
            alert("Please enter a city name");
            return;
        }

        cityName.textContent = "Loading...";

        const location = await getCityCoordinates(city);

        const weatherData = await getWeatherData(location);

        displayCurrentWeather(weatherData, location.name);

        displayHourlyForecast(weatherData.hourly);

        displayTenDayForecast(weatherData.daily);

        displayMonthlyForecast(weatherData.daily);

        await getAirQuality(location);

        console.log("Weather successfully loaded:", location.name);

    } catch (error) {

        console.error("Weather App Error:", error);

        cityName.textContent = "City not found";

        alert(error.message);
    }
}


// ==========================================
// 13. SEARCH BUTTON EVENT
// ==========================================

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = searchInput.value.trim();

    searchWeather(city);
});


// ==========================================
// 14. DEFAULT CITY
// ==========================================

searchWeather("Lucknow");

// ===========================
// 15. icon change
// ===========================
function updateTemperatureIcon(temp) {

    if (temp >= 35) {
        weatherIcon.src = "images/sunny.png";
    }
    else if (temp >= 25) {
        weatherIcon.src = "images/partly-cloudy.png";
    }
    else if (temp >= 15) {
        weatherIcon.src = "images/icons8-cloudy-512.png";
    }
    else {
        weatherIcon.src = "images/full-moon.png";
    }
}