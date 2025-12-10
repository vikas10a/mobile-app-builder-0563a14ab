import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const OPENWEATHER_API_KEY = Deno.env.get('OPENWEATHER_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WeatherRequest {
  lat: number;
  lng: number;
  timestamp?: string;
}

interface WeatherResponse {
  condition: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { lat, lng, timestamp }: WeatherRequest = await req.json();

    if (!lat || !lng) {
      return new Response(
        JSON.stringify({ error: 'Latitude and longitude are required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log(`Fetching weather for coordinates: ${lat}, ${lng}`);

    // Use current weather API (for real-time) or historical data API
    // For simplicity, we'll use current weather
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${OPENWEATHER_API_KEY}&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenWeather API error:', errorData);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch weather data' }),
        {
          status: response.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const weatherData = await response.json();

    // Map OpenWeather condition codes to our simplified categories
    const mainCondition = weatherData.weather[0].main.toLowerCase();
    let condition = 'cloudy';
    
    if (mainCondition.includes('clear')) {
      condition = 'sunny';
    } else if (mainCondition.includes('rain') || mainCondition.includes('drizzle')) {
      condition = 'rainy';
    } else if (mainCondition.includes('cloud')) {
      condition = 'cloudy';
    }

    const result: WeatherResponse = {
      condition,
      temperature: Math.round(weatherData.main.temp),
      description: weatherData.weather[0].description,
      humidity: weatherData.main.humidity,
      windSpeed: weatherData.wind.speed,
    };

    console.log('Weather data fetched successfully:', result);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in get-weather function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
