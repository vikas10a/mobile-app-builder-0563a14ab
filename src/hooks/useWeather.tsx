import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface WeatherData {
  condition: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
}

export function useWeather() {
  const [isLoading, setIsLoading] = useState(false);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const { toast } = useToast();

  const fetchWeather = async (lat: number, lng: number, timestamp?: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-weather', {
        body: { lat, lng, timestamp }
      });

      if (error) throw error;

      setWeatherData(data);
      
      toast({
        title: "Weather data fetched",
        description: `Current conditions: ${data.description}`,
      });

      return data;
    } catch (error: any) {
      console.error('Error fetching weather:', error);
      toast({
        title: "Weather fetch failed",
        description: error.message || "Could not fetch weather data",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    fetchWeather,
    isLoading,
    weatherData,
  };
}
