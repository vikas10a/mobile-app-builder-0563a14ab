import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ValidationForm from "@/components/ValidationForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Download, Trash2, MapPin, Calendar, Cloud, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface PredictionDetail {
  id: string;
  created_at: string;
  dry_green_g: number;
  dry_dead_g: number;
  dry_clover_g: number;
  gdm_g: number;
  dry_total_g: number;
  confidence_score: number;
  image: {
    raw_image_url: string;
  };
  metadata?: {
    location_name?: string;
    location_lat?: number;
    location_lng?: number;
    weather_condition?: string;
    ndvi_value?: number;
    pasture_height_cm?: number;
    notes?: string;
    measurement_date?: string;
  };
}

export default function PredictionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [prediction, setPrediction] = useState<PredictionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasValidation, setHasValidation] = useState(false);
  const [showValidationForm, setShowValidationForm] = useState(false);

  useEffect(() => {
    loadPrediction();
  }, [id]);

  const loadPrediction = async () => {
    if (!id) return;

      try {
        const { data, error } = await supabase
          .from('predictions')
          .select(`
            *,
            image:images(raw_image_url),
            metadata:metadata_inputs(*)
          `)
          .eq('id', id)
          .single();

        if (error) throw error;
        
        // Check if validation exists
        const { data: validationData } = await supabase
          .from('prediction_validation')
          .select('id')
          .eq('prediction_id', id)
          .maybeSingle();
        
        setHasValidation(!!validationData);

      setPrediction({
        ...data,
        image: Array.isArray(data.image) ? data.image[0] : data.image,
        metadata: Array.isArray(data.metadata) ? data.metadata[0] : data.metadata
      });
    } catch (error) {
      console.error("Error loading prediction:", error);
      toast({
        title: "Error",
        description: "Failed to load prediction details.",
        variant: "destructive"
      });
      navigate("/history");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      const { error } = await supabase
        .from('predictions')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Deleted",
        description: "Prediction deleted successfully."
      });
      
      navigate("/history");
    } catch (error) {
      console.error("Error deleting prediction:", error);
      toast({
        title: "Error",
        description: "Failed to delete prediction.",
        variant: "destructive"
      });
    }
  };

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
      description: "Prediction exported successfully."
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

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="font-heading text-2xl font-bold">Prediction Details</h1>
          <p className="text-sm text-muted-foreground">ID: {id}</p>
        </div>
        <Badge variant="outline">
          {Math.round(prediction.confidence_score)}% Confidence
        </Badge>
      </div>

      {/* Image */}
      <Card>
        <CardContent className="p-4">
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-muted">
            <img 
              src={prediction.image.raw_image_url} 
              alt="Pasture"
              className="w-full h-full object-cover"
            />
          </div>
        </CardContent>
      </Card>

      {/* Location & Time Info */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm">Location</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{prediction.metadata?.location_name || 'Not specified'}</p>
            {prediction.metadata?.location_lat && prediction.metadata?.location_lng && (
              <p className="text-xs text-muted-foreground mt-1">
                {prediction.metadata.location_lat.toFixed(4)}° N, {prediction.metadata.location_lng.toFixed(4)}° W
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm">Date & Time</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{new Date(prediction.created_at).toLocaleDateString()}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {new Date(prediction.created_at).toLocaleTimeString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm">Weather</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{prediction.metadata?.weather_condition || 'Not specified'}</p>
            {prediction.metadata?.ndvi_value && (
              <p className="text-xs text-muted-foreground mt-1">
                NDVI: {prediction.metadata.ndvi_value.toFixed(2)}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Biomass Results */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Biomass Measurements</CardTitle>
          <CardDescription>Predicted values in grams</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Dry Green</p>
              <p className="text-2xl font-bold text-primary">{prediction.dry_green_g}g</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Dry Dead</p>
              <p className="text-2xl font-bold text-secondary">{prediction.dry_dead_g}g</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Dry Clover</p>
              <p className="text-2xl font-bold text-accent">{prediction.dry_clover_g}g</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Green Dry Matter</p>
              <p className="text-2xl font-bold text-primary">{prediction.gdm_g}g</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total Dry</p>
              <p className="text-2xl font-bold">{prediction.dry_total_g}g</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Metadata */}
      {(prediction.metadata?.pasture_height_cm || prediction.metadata?.notes) && (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Additional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {prediction.metadata?.pasture_height_cm && (
              <div>
                <p className="text-sm text-muted-foreground">Pasture Height</p>
                <p className="font-medium">{prediction.metadata.pasture_height_cm} cm</p>
              </div>
            )}
            {prediction.metadata?.notes && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Notes</p>
                  <p className="text-sm">{prediction.metadata.notes}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button variant="outline" className="flex-1" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="flex-1">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Prediction</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this prediction? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Validation Section */}
      {!hasValidation && !showValidationForm && (
        <div className="flex justify-center">
          <Button 
            variant="outline" 
            onClick={() => setShowValidationForm(true)}
            className="w-full max-w-md"
          >
            Add Validation Data
          </Button>
        </div>
      )}

      {showValidationForm && !hasValidation && prediction && (
        <ValidationForm
          predictionId={prediction.id}
          predictedValues={{
            dry_green_g: prediction.dry_green_g,
            dry_dead_g: prediction.dry_dead_g,
            dry_clover_g: prediction.dry_clover_g,
            gdm_g: prediction.gdm_g,
            dry_total_g: prediction.dry_total_g
          }}
          onValidationComplete={() => {
            setHasValidation(true);
            setShowValidationForm(false);
            toast({
              title: "Success",
              description: "Validation data submitted successfully."
            });
          }}
        />
      )}

      {hasValidation && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-primary">
              <CheckCircle2 className="h-5 w-5" />
              <p className="font-medium">This prediction has been validated</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
