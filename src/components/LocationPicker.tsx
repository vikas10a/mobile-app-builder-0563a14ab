import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { MapPin, Navigation, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number, name: string) => void;
  initialLocation?: { lat: number; lng: number; name: string };
}

export function LocationPicker({ onLocationSelect, initialLocation }: LocationPickerProps) {
  const [position, setPosition] = useState<[number, number] | null>(
    initialLocation ? [initialLocation.lat, initialLocation.lng] : null
  );
  const [locationName, setLocationName] = useState(initialLocation?.name || '');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const { toast } = useToast();

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation",
        variant: "destructive",
      });
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setPosition([latitude, longitude]);
        setIsGettingLocation(false);
        toast({
          title: "Location captured",
          description: "Your current GPS location has been set",
        });
      },
      (error) => {
        setIsGettingLocation(false);
        toast({
          title: "Location error",
          description: error.message,
          variant: "destructive",
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    if (position && locationName) {
      onLocationSelect(position[0], position[1], locationName);
    } else if (position) {
      onLocationSelect(position[0], position[1], locationName || 'GPS Location');
    }
  }, [position, locationName]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="location-name">Location Name</Label>
          <Input
            id="location-name"
            placeholder="e.g., North Paddock"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>GPS Coordinates</Label>
          <Button
            type="button"
            variant="outline"
            onClick={handleGetCurrentLocation}
            disabled={isGettingLocation}
            className="w-full"
          >
            {isGettingLocation ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Getting location...
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4 mr-2" />
                Use Current Location
              </>
            )}
          </Button>
        </div>
      </div>

      {position && (
        <div className="flex items-center gap-2 p-3 rounded-lg border bg-muted/50">
          <MapPin className="w-5 h-5 text-primary" />
          <div className="text-sm">
            <span className="font-medium">Coordinates: </span>
            <span className="text-muted-foreground">
              {position[0].toFixed(6)}, {position[1].toFixed(6)}
            </span>
          </div>
        </div>
      )}
      
      <p className="text-xs text-muted-foreground">
        Click "Use Current Location" to capture your GPS coordinates
      </p>
    </div>
  );
}
