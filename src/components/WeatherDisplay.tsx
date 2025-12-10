import { Cloud, CloudRain, Sun, Droplets, Wind } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";

interface WeatherDisplayProps {
  condition: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
}

export function WeatherDisplay({
  condition,
  temperature,
  description,
  humidity,
  windSpeed,
}: WeatherDisplayProps) {
  const getWeatherIcon = () => {
    switch (condition) {
      case 'sunny':
        return <Sun className="w-8 h-8 text-yellow-500" />;
      case 'rainy':
        return <CloudRain className="w-8 h-8 text-blue-500" />;
      case 'cloudy':
      default:
        return <Cloud className="w-8 h-8 text-gray-500" />;
    }
  };

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-accent/5">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0">
            {getWeatherIcon()}
          </div>
          
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{temperature}°C</span>
              <Badge variant="secondary" className="capitalize">
                {condition}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground capitalize">{description}</p>
          </div>
        </div>

        <div className="mt-3 flex gap-4 text-sm">
          <div className="flex items-center gap-1">
            <Droplets className="w-4 h-4 text-blue-500" />
            <span>{humidity}%</span>
          </div>
          <div className="flex items-center gap-1">
            <Wind className="w-4 h-4 text-gray-500" />
            <span>{windSpeed} m/s</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
