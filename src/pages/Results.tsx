import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Leaf, Download, Share2, Camera, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface PredictionData {
  id: string;
  dry_green_g: number;
  dry_dead_g: number;
  dry_clover_g: number;
  gdm_g: number;
  dry_total_g: number;
  confidence_score: number;
  created_at: string;
  image: {
    raw_image_url: string;
  };
  metadata?: {
    location_name?: string;
    ndvi_value?: number;
    pasture_height_cm?: number;
    weather_condition?: string;
  };
}

export default function Results() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPrediction = async () => {
      const predictionId = sessionStorage.getItem("lastPredictionId");
      
      if (!predictionId) {
        toast({
          title: "No Prediction Found",
          description: "Please create a new prediction first.",
          variant: "destructive"
        });
        navigate("/capture");
        return;
      }

      try {
        const { data, error } = await supabase
          .from('predictions')
          .select(`
            *,
            image:images(raw_image_url),
            metadata:metadata_inputs(*)
          `)
          .eq('id', predictionId)
          .single();

        if (error) throw error;
        
        setPrediction({
          ...data,
          image: Array.isArray(data.image) ? data.image[0] : data.image,
          metadata: Array.isArray(data.metadata) ? data.metadata[0] : data.metadata
        });
      } catch (error) {
        console.error("Error loading prediction:", error);
        toast({
          title: "Error",
          description: "Failed to load prediction results.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    loadPrediction();
  }, [navigate, toast]);

  const handleExport = async () => {
    if (!prediction) return;
    
    const { exportToCSV } = await import("@/lib/exportData");
    exportToCSV([{
      id: prediction.id,
      date: new Date(prediction.created_at).toLocaleDateString(),
      location: prediction.metadata?.location_name,
      dry_green_g: prediction.dry_green_g,
      dry_dead_g: prediction.dry_dead_g,
      dry_clover_g: prediction.dry_clover_g,
      gdm_g: prediction.gdm_g,
      dry_total_g: prediction.dry_total_g,
      confidence_score: prediction.confidence_score,
      ndvi: prediction.metadata?.ndvi_value,
      height: prediction.metadata?.pasture_height_cm,
      weather: prediction.metadata?.weather_condition
    }], `prediction-${prediction.id}.csv`);
    
    toast({
      title: "Exported",
      description: "Prediction exported to CSV successfully."
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!prediction) {
    return null;
  }

  const results = [
    { label: "Dry Green", value: prediction.dry_green_g, unit: "g", color: "text-primary" },
    { label: "Dry Dead", value: prediction.dry_dead_g, unit: "g", color: "text-secondary" },
    { label: "Dry Clover", value: prediction.dry_clover_g, unit: "g", color: "text-accent" },
    { label: "Green Dry Matter (GDM)", value: prediction.gdm_g, unit: "g", color: "text-primary" },
    { label: "Total Dry", value: prediction.dry_total_g, unit: "g", color: "text-foreground" },
  ];

  // Convert confidence from decimal (0-1) to percentage (0-100)
  const confidencePercent = prediction.confidence_score <= 1 
    ? prediction.confidence_score * 100 
    : prediction.confidence_score;

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-2xl font-bold">Prediction Results</h1>
          <Badge variant="outline" className="text-sm">
            <Leaf className="mr-1 h-3 w-3" />
            {Math.round(confidencePercent)}% Confidence
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Analyzed on {new Date(prediction.created_at).toLocaleString()}
        </p>
      </div>

      {/* Image Preview */}
      <Card>
        <CardContent className="p-4">
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-muted">
            <img 
              src={prediction.image.raw_image_url} 
              alt="Analyzed pasture"
              className="w-full h-full object-cover"
            />
          </div>
        </CardContent>
      </Card>

      {/* Confidence Indicator */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Model Confidence</CardTitle>
          <CardDescription>Prediction reliability score</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Progress value={confidencePercent} className="h-3" />
          <p className="text-sm text-muted-foreground">
            {confidencePercent >= 90
              ? "Excellent - High confidence prediction"
              : confidencePercent >= 80
              ? "Good - Reliable prediction"
              : "Fair - Consider taking additional measurements"}
          </p>
        </CardContent>
      </Card>

      {/* Biomass Results */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((result, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {result.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${result.color}`}>
                {result.value}
                <span className="ml-1 text-lg font-normal">{result.unit}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button variant="outline" className="flex-1" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export Results
        </Button>
        <Button 
          variant="outline" 
          className="flex-1"
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: 'Biomass Prediction Results',
                text: `GDM: ${prediction.gdm_g}g, Confidence: ${Math.round(confidencePercent)}%`
              });
            }
          }}
        >
          <Share2 className="mr-2 h-4 w-4" />
          Share
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link to="/capture" className="flex-1">
          <Button className="w-full">
            <Camera className="mr-2 h-4 w-4" />
            New Prediction
          </Button>
        </Link>
        <Link to="/dashboard" className="flex-1">
          <Button variant="secondary" className="w-full">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
