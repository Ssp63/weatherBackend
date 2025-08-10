require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// Allow only your Vercel frontend
app.use(cors({
    origin: "https://your-vercel-app-name.vercel.app"
}));

const PORT = process.env.PORT || 3000;

// API: By Coords
app.get('/api/weather/coords', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    const { API_KEY } = process.env;
    if (!lat || !lon) return res.status(400).json({ error: 'Latitude and longitude are required.' });
    if (!API_KEY) throw new Error('API key is missing.');

    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    const [currentWeatherResponse, forecastResponse] = await Promise.all([
      fetch(currentWeatherUrl),
      fetch(forecastUrl),
    ]);

    if (!currentWeatherResponse.ok || !forecastResponse.ok) {
      throw new Error('Weather API error.');
    }

    const currentWeather = await currentWeatherResponse.json();
    const forecast = await forecastResponse.json();

    res.json({ currentWeather, forecast });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: error.message });
  }
});

// API: By City
app.get('/api/weather/:city', async (req, res) => {
  try {
    const { city } = req.params;
    const { API_KEY } = process.env;
    if (!API_KEY) throw new Error('API key is missing.');

    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

    const [currentWeatherResponse, forecastResponse] = await Promise.all([
      fetch(currentWeatherUrl),
      fetch(forecastUrl),
    ]);

    if (!currentWeatherResponse.ok || !forecastResponse.ok) {
      throw new Error('City not found.');
    }

    const currentWeather = await currentWeatherResponse.json();
    const forecast = await forecastResponse.json();

    res.json({ currentWeather, forecast });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
