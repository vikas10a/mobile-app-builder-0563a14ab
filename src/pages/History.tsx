import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Download, Calendar, MapPin, Leaf, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Prediction {
  id: string;
  created_at: string;
  gdm_g: number;
  confidence_score: number;
  image: {
    raw_image_url: string;
  };
  metadata?: {
    location_name?: string;
  };
}

export default function History() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPredictions();
  }, []);

  const loadPredictions = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to view your predictions.",
          variant: "destructive"
        });
        return;
      }

      const { data, error } = await supabase
        .from('predictions')
        .select(`
          id,
          created_at,
          gdm_g,
          confidence_score,
          image:images!inner(raw_image_url, user_id),
          metadata:metadata_inputs(location_name)
        `)
        .eq('image.user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setPredictions(data.map(p => ({
        ...p,
        image: Array.isArray(p.image) ? p.image[0] : p.image,
        metadata: Array.isArray(p.metadata) ? p.metadata[0] : p.metadata
      })));
    } catch (error) {
      console.error("Error loading predictions:", error);
      toast({
        title: "Error",
        description: "Failed to load prediction history.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExportAll = async () => {
    const { exportToCSV } = await import("@/lib/exportData");
    
    const { data, error } = await supabase
      .from('predictions')
      .select(`
        *,
        image:images(raw_image_url),
        metadata:metadata_inputs(*)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export predictions.",
        variant: "destructive"
      });
      return;
    }

    const exportData = data.map(p => ({
      id: p.id,
      date: new Date(p.created_at).toLocaleDateString(),
      location: p.metadata?.[0]?.location_name,
      dry_green_g: p.dry_green_g,
      dry_dead_g: p.dry_dead_g,
      dry_clover_g: p.dry_clover_g,
      gdm_g: p.gdm_g,
      dry_total_g: p.dry_total_g,
      confidence_score: p.confidence_score,
      ndvi: p.metadata?.[0]?.ndvi_value,
      height: p.metadata?.[0]?.pasture_height_cm,
      weather: p.metadata?.[0]?.weather_condition
    }));

    exportToCSV(exportData, 'all-predictions.csv');
    
    toast({
      title: "Exported",
      description: `${exportData.length} predictions exported successfully.`
    });
  };

  const filteredPredictions = predictions.filter(p => 
    !searchQuery || 
    p.metadata?.location_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    new Date(p.created_at).toLocaleDateString().includes(searchQuery)
  );

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Prediction History</h1>
          <p className="text-sm text-muted-foreground">
            View and manage all your biomass predictions
          </p>
        </div>
        <Button onClick={handleExportAll} disabled={predictions.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Export All
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by location, date..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p>{filteredPredictions.length} predictions found</p>
      </div>

      {/* Predictions List */}
      <div className="space-y-4">
        {filteredPredictions.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Leaf className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No Predictions Yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start by capturing a pasture image to create your first prediction.
              </p>
              <Link to="/capture">
                <Button>Create Prediction</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          filteredPredictions.map((prediction) => (
            <Link key={prediction.id} to={`/prediction-detail/${prediction.id}`}>
              <Card className="overflow-hidden transition-colors hover:bg-muted/50">
                <CardContent className="p-0">
                  <div className="flex gap-4 p-4">
                    {/* Image Thumbnail */}
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img 
                        src={prediction.image.raw_image_url} 
                        alt="Pasture"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">
                            {prediction.metadata?.location_name || 'Unknown Location'}
                          </h3>
                          <Badge variant="secondary" className="ml-2">
                            {Math.round(prediction.confidence_score)}%
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(prediction.created_at).toLocaleDateString()}
                          </span>
                          {prediction.metadata?.location_name && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {prediction.metadata.location_name}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-2">
                        <p className="text-sm font-medium text-primary">
                          GDM: {prediction.gdm_g}g
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
