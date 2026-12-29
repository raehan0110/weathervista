module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed',
    });
  }

  try {
    const { lat, lon } = req.query;

    // Validate coordinates
    const latitude = Number(lat);
    const longitude = Number(lon);

    if (
      lat === undefined ||
      lon === undefined ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        error: 'Valid latitude and longitude are required.',
      });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: 'Weather API configuration is missing.',
      });
    }

    const baseUrl = 'https://api.openweathermap.org/data/2.5';

    const currentUrl = new URL(`${baseUrl}/weather`);
    currentUrl.searchParams.set('lat', latitude);
    currentUrl.searchParams.set('lon', longitude);
    currentUrl.searchParams.set('appid', apiKey);
    currentUrl.searchParams.set('units', 'metric');

    const forecastUrl = new URL(`${baseUrl}/forecast`);
    forecastUrl.searchParams.set('lat', latitude);
    forecastUrl.searchParams.set('lon', longitude);
    forecastUrl.searchParams.set('appid', apiKey);
    forecastUrl.searchParams.set('units', 'metric');

    // Fetch current weather and forecast simultaneously
    const [currentResponse, forecastResponse] = await Promise.all([
      fetch(currentUrl),
      fetch(forecastUrl),
    ]);

    if (!currentResponse.ok || !forecastResponse.ok) {
      throw new Error('Unable to retrieve weather information.');
    }

    const [current, forecast] = await Promise.all([
      currentResponse.json(),
      forecastResponse.json(),
    ]);

    // Group forecast entries by local calendar date
    const dailyGroups = {};

    forecast.list.forEach((item) => {
      const date = item.dt_txt.split(' ')[0];

      if (!dailyGroups[date]) {
        dailyGroups[date] = [];
      }

      dailyGroups[date].push(item);
    });

    // Build daily forecast summaries
    const daily = Object.entries(dailyGroups)
      .slice(0, 5)
      .map(([date, entries]) => {
        const temperatures = entries.map((item) => item.main.temp);

        // Select the entry closest to midday for its weather icon
        const representative = entries.reduce((best, item) => {
          const hour = Number(item.dt_txt.slice(11, 13));

          const bestHour = Number(best.dt_txt.slice(11, 13));

          return Math.abs(hour - 12) < Math.abs(bestHour - 12) ? item : best;
        });

        return {
          date,
          temp_max: Math.round(Math.max(...temperatures)),
          temp_min: Math.round(Math.min(...temperatures)),
          description: representative.weather[0].description,
          icon: representative.weather[0].icon,
          weatherCode: representative.weather[0].id,
          precipitationProbability: Math.round(
            Math.max(...entries.map((item) => item.pop || 0)) * 100
          ),
        };
      });

    return res.status(200).json({
      location: {
        name: current.name,
        country: current.sys.country,
        timezone: current.timezone,
      },

      current: {
        temperature: current.main.temp,
        feelsLike: current.main.feels_like,
        humidity: current.main.humidity,
        windSpeed: current.wind.speed,
        description: current.weather[0].description,
        icon: current.weather[0].icon,
        weatherCode: current.weather[0].id,
        sunrise: current.sys.sunrise,
        sunset: current.sys.sunset,
      },

      daily,
    });
  } catch (error) {
    console.error('Weather API error:', error.message);

    return res.status(502).json({
      error: 'Unable to retrieve weather data. Please try again.',
    });
  }
};
