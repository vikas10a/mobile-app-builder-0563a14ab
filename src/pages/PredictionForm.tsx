import { useState, useEffect, Suspense, lazy } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Camera } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useOfflineSync } from "@/contexts/OfflineSyncContext";
import { saveOfflinePrediction } from "@/lib/offlineStorage";
import { LocationPicker } from "@/components/LocationPicker";
import { useWeather } from "@/hooks/useWeather";
import { WeatherDisplay } from "@/components/WeatherDisplay";

const PredictionLoadingAnimation = lazy(() => import("@/components/PredictionLoadingAnimation"));

export default function PredictionForm() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isOnline, pendingCount } = useOfflineSync();
  const [date, setDate] = useState<Date>();
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number; name: string } | null>(null);
  const [weather, setWeather] = useState<string>("");
  const { fetchWeather, isLoading: isLoadingWeather, weatherData } = useWeather();

  useEffect(() => {
    const image = sessionStorage.getItem("capturedImage");
    if (image) {
      setCapturedImage(image);
    } else {
      toast({
        title: "No Image Found",
        description: "Please capture an image first.",
        variant: "destructive"
      });
      navigate("/capture");
    }
  }, [navigate, toast]);

  // Auto-fetch weather when location changes
  useEffect(() => {
    if (location && isOnline) {
      const getWeather = async () => {
        const weatherData = await fetchWeather(
          location.lat, 
          location.lng, 
          date?.toISOString()
        );
        if (weatherData) {
          setWeather(weatherData.condition);
        }
      };
      getWeather();
    }
  }, [location, date, isOnline]);

  const handlePredict = async () => {
    if (!capturedImage) return;
    
    setIsProcessing(true);
    
    try {
      const { predictBiomass } = await import("@/lib/predictionModel");
      
      const formData = new FormData(document.querySelector('form')!);
      const ndvi = formData.get('ndvi') ? parseFloat(formData.get('ndvi') as string) : undefined;
      const height = formData.get('height') ? parseFloat(formData.get('height') as string) : undefined;
      const notes = formData.get('notes') as string || undefined;
      const measurementDate = date?.toISOString();
      
      // Run prediction
      const prediction = await predictBiomass({ imageData: capturedImage, ndvi, height });

      // If offline, save to IndexedDB
      if (!isOnline) {
        const imageBlob = await fetch(capturedImage).then(r => r.blob());
        const offlinePrediction = {
          id: `offline-${Date.now()}`,
          imageData: capturedImage,
          imageBlob,
          prediction,
          metadata: {
            ndvi,
            height,
            locationName: location?.name,
            locationLat: location?.lat,
            locationLng: location?.lng,
            weather,
            notes,
            measurementDate
          },
          timestamp: Date.now(),
          synced: false
        };

        await saveOfflinePrediction(offlinePrediction);
        
        toast({
          title: "Saved Offline",
          description: "Prediction saved. It will sync when you're back online.",
        });
        
        navigate("/offline");
        return;
      }

      // If online, save to Supabase
      const supabase = (await import("@/integrations/supabase/client")).supabase;
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const imageBlob = await fetch(capturedImage).then(r => r.blob());
        const fileName = `${user.id}/${Date.now()}.jpg`;
        
        const { error: uploadError } = await supabase.storage.from('images-raw').upload(fileName, imageBlob);
        if (uploadError) throw uploadError;
        
        const { data: { publicUrl } } = supabase.storage.from('images-raw').getPublicUrl(fileName);
        
        const { data: imageData, error: imageError } = await supabase
          .from('images')
          .insert({ user_id: user.id, raw_image_url: publicUrl, file_size: imageBlob.size, mime_type: imageBlob.type })
          .select().single();
        
        if (imageError) throw imageError;
        
        let metadataId = null;
        if (ndvi || height || location || weather || notes || measurementDate) {
          const { data: metadataData, error: metadataError } = await supabase
            .from('metadata_inputs')
            .insert({
              image_id: imageData.id, 
              ndvi_value: ndvi, 
              pasture_height_cm: height,
              location_name: location?.name,
              location_lat: location?.lat,
              location_lng: location?.lng,
              weather_condition: weather, 
              notes, 
              measurement_date: measurementDate
            })
            .select().single();
          
          if (metadataError) throw metadataError;
          metadataId = metadataData.id;
        }
        
        const { data: predictionData, error: predictionError } = await supabase
          .from('predictions')
          .insert({
            image_id: imageData.id, metadata_input_id: metadataId,
            dry_green_g: prediction.dry_green_g, dry_dead_g: prediction.dry_dead_g,
            dry_clover_g: prediction.dry_clover_g, gdm_g: prediction.gdm_g,
            dry_total_g: prediction.dry_total_g, confidence_score: prediction.confidence_score,
            processing_time_ms: prediction.processing_time_ms, model_version: '1.0.0'
          })
          .select().single();
        
        if (predictionError) throw predictionError;
        sessionStorage.setItem("lastPredictionId", predictionData.id);
      }
      
      navigate("/results");
    } catch (error) {
      console.error("Prediction error:", error);
      toast({ title: "Prediction Failed", description: "Unable to process prediction.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetake = () => {
    sessionStorage.removeItem("capturedImage");
    navigate("/capture");
  };

  return (
    <>
      {isProcessing && (
        <Suspense fallback={null}>
          <PredictionLoadingAnimation />
        </Suspense>
      )}
      
      <div className="container mx-auto px-4 py-6">
        <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <CardTitle className="font-heading text-2xl">Supplementary Data</CardTitle>
          <CardDescription>Add additional information to improve prediction accuracy</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Captured Image</Label>
              <Button variant="outline" size="sm" onClick={handleRetake} className="gap-2">
                <Camera className="h-4 w-4" />Retake Photo
              </Button>
            </div>
            <div className="aspect-video w-full overflow-hidden rounded-lg border bg-muted">
              {capturedImage ? (
                <img src={capturedImage} alt="Captured pasture" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">Loading...</div>
              )}
            </div>
          </div>

          <form className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ndvi">NDVI Value</Label>
                <Input id="ndvi" name="ndvi" type="number" step="0.01" placeholder="0.00 - 1.00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height">Pasture Height (cm)</Label>
                <Input id="height" name="height" type="number" step="0.1" placeholder="e.g., 15.5" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <LocationPicker 
                onLocationSelect={(lat, lng, name) => setLocation({ lat, lng, name })}
                initialLocation={location || undefined}
              />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Weather</Label>
              <Select 
                name="weather" 
                value={weather}
                onValueChange={setWeather}
                disabled={isLoadingWeather}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isLoadingWeather ? "Fetching weather..." : "Select weather"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sunny">☀️ Sunny</SelectItem>
                  <SelectItem value="cloudy">☁️ Cloudy</SelectItem>
                  <SelectItem value="rainy">🌧️ Rainy</SelectItem>
                </SelectContent>
              </Select>
              {isLoadingWeather && (
                <p className="text-xs text-muted-foreground">Automatically fetching weather data...</p>
              )}
              {weather && !isLoadingWeather && location && (
                <p className="text-xs text-muted-foreground">
                  Auto-detected from {location.name || 'your location'}
                </p>
              )}
              {weatherData && !isLoadingWeather && (
                <div className="mt-2">
                  <WeatherDisplay
                    condition={weatherData.condition}
                    temperature={weatherData.temperature}
                    description={weatherData.description}
                    humidity={weatherData.humidity}
                    windSpeed={weatherData.windSpeed}
                  />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" placeholder="Observations..." rows={3} />
            </div>
          </form>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => navigate("/dashboard")}>Cancel</Button>
            <Button className="flex-1" onClick={handlePredict} disabled={isProcessing}>
              {isProcessing ? "Processing..." : "Predict Biomass"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
    </>
  );
}
