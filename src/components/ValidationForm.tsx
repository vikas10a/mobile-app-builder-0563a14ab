import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ValidationFormProps {
  predictionId: string;
  predictedValues: {
    dry_green_g: number;
    dry_dead_g: number;
    dry_clover_g: number;
    gdm_g: number;
    dry_total_g: number;
  };
  onValidationComplete?: () => void;
}

export default function ValidationForm({ 
  predictionId, 
  predictedValues,
  onValidationComplete 
}: ValidationFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    actual_dry_green_g: "",
    actual_dry_dead_g: "",
    actual_dry_clover_g: "",
    actual_gdm_g: "",
    actual_dry_total_g: "",
    validation_notes: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('prediction_validation')
        .insert({
          prediction_id: predictionId,
          actual_dry_green_g: formData.actual_dry_green_g ? parseFloat(formData.actual_dry_green_g) : null,
          actual_dry_dead_g: formData.actual_dry_dead_g ? parseFloat(formData.actual_dry_dead_g) : null,
          actual_dry_clover_g: formData.actual_dry_clover_g ? parseFloat(formData.actual_dry_clover_g) : null,
          actual_gdm_g: formData.actual_gdm_g ? parseFloat(formData.actual_gdm_g) : null,
          actual_dry_total_g: formData.actual_dry_total_g ? parseFloat(formData.actual_dry_total_g) : null,
          validation_notes: formData.validation_notes || null
        });

      if (error) throw error;

      toast({
        title: "Validation Submitted",
        description: "Thank you for helping improve the model!",
      });

      onValidationComplete?.();
    } catch (error) {
      console.error("Error submitting validation:", error);
      toast({
        title: "Submission Failed",
        description: "Could not submit validation data.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateError = (actual: string, predicted: number) => {
    if (!actual) return null;
    const actualValue = parseFloat(actual);
    const error = ((actualValue - predicted) / predicted * 100).toFixed(1);
    return error;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-primary" />
          Validate Prediction
        </CardTitle>
        <CardDescription>
          Enter actual measured values to help improve model accuracy
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="actual_dry_green_g">
                Actual Dry Green (g)
                <span className="ml-2 text-xs text-muted-foreground">
                  Predicted: {predictedValues.dry_green_g}g
                </span>
              </Label>
              <Input
                id="actual_dry_green_g"
                type="number"
                step="0.1"
                placeholder="Enter actual value"
                value={formData.actual_dry_green_g}
                onChange={(e) => setFormData({ ...formData, actual_dry_green_g: e.target.value })}
              />
              {formData.actual_dry_green_g && (
                <p className="text-xs text-muted-foreground">
                  Error: {calculateError(formData.actual_dry_green_g, predictedValues.dry_green_g)}%
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="actual_dry_dead_g">
                Actual Dry Dead (g)
                <span className="ml-2 text-xs text-muted-foreground">
                  Predicted: {predictedValues.dry_dead_g}g
                </span>
              </Label>
              <Input
                id="actual_dry_dead_g"
                type="number"
                step="0.1"
                placeholder="Enter actual value"
                value={formData.actual_dry_dead_g}
                onChange={(e) => setFormData({ ...formData, actual_dry_dead_g: e.target.value })}
              />
              {formData.actual_dry_dead_g && (
                <p className="text-xs text-muted-foreground">
                  Error: {calculateError(formData.actual_dry_dead_g, predictedValues.dry_dead_g)}%
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="actual_dry_clover_g">
                Actual Dry Clover (g)
                <span className="ml-2 text-xs text-muted-foreground">
                  Predicted: {predictedValues.dry_clover_g}g
                </span>
              </Label>
              <Input
                id="actual_dry_clover_g"
                type="number"
                step="0.1"
                placeholder="Enter actual value"
                value={formData.actual_dry_clover_g}
                onChange={(e) => setFormData({ ...formData, actual_dry_clover_g: e.target.value })}
              />
              {formData.actual_dry_clover_g && (
                <p className="text-xs text-muted-foreground">
                  Error: {calculateError(formData.actual_dry_clover_g, predictedValues.dry_clover_g)}%
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="actual_gdm_g">
                Actual GDM (g)
                <span className="ml-2 text-xs text-muted-foreground">
                  Predicted: {predictedValues.gdm_g}g
                </span>
              </Label>
              <Input
                id="actual_gdm_g"
                type="number"
                step="0.1"
                placeholder="Enter actual value"
                value={formData.actual_gdm_g}
                onChange={(e) => setFormData({ ...formData, actual_gdm_g: e.target.value })}
              />
              {formData.actual_gdm_g && (
                <p className="text-xs text-muted-foreground">
                  Error: {calculateError(formData.actual_gdm_g, predictedValues.gdm_g)}%
                </p>
              )}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="actual_dry_total_g">
                Actual Total Dry (g)
                <span className="ml-2 text-xs text-muted-foreground">
                  Predicted: {predictedValues.dry_total_g}g
                </span>
              </Label>
              <Input
                id="actual_dry_total_g"
                type="number"
                step="0.1"
                placeholder="Enter actual value"
                value={formData.actual_dry_total_g}
                onChange={(e) => setFormData({ ...formData, actual_dry_total_g: e.target.value })}
              />
              {formData.actual_dry_total_g && (
                <p className="text-xs text-muted-foreground">
                  Error: {calculateError(formData.actual_dry_total_g, predictedValues.dry_total_g)}%
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="validation_notes">Notes (Optional)</Label>
            <Textarea
              id="validation_notes"
              placeholder="Add any observations or comments about the validation..."
              rows={3}
              value={formData.validation_notes}
              onChange={(e) => setFormData({ ...formData, validation_notes: e.target.value })}
            />
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3">
            <AlertCircle className="h-4 w-4 text-primary mt-0.5" />
            <p className="text-xs text-muted-foreground">
              Your validation data helps train future versions of the model. All data is anonymized and used solely for model improvement.
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Validation"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
