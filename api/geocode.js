module.exports = async (req, res) => {
  // Allow GET requests only
  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    const { city } = req.query;

    // Validate city input
    if (!city || city.trim().length < 2) {
      return res.status(400).json({
        error: 'Please enter at least 2 characters.'
      });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: 'Weather API configuration is missing.'
      });
    }

    // Search cities using OpenWeather Geocoding API
    const url = new URL(
      'https://api.openweathermap.org/geo/1.0/direct'
    );

    url.searchParams.set('q', city.trim());
    url.searchParams.set('limit', '5');
    url.searchParams.set('appid', apiKey);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('City search service is unavailable.');
    }

    const cities = await response.json();

    // Return simplified city information
    const results = cities.map((location) => ({
      name: location.name,
      state: location.state || '',
      country: location.country,
      latitude: location.lat,
      longitude: location.lon
    }));

    return res.status(200).json({
      results
    });

  } catch (error) {
    console.error('Geocoding error:', error.message);

    return res.status(500).json({
      error: 'Unable to search for cities. Please try again.'
    });
  }
};
