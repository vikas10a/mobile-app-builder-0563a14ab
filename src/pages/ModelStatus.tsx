import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Brain, Zap, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { getModelStatus, loadModel, benchmarkModel } from "@/lib/predictionModel";
import { useToast } from "@/hooks/use-toast";

export default function ModelStatus() {
  const { toast } = useToast();
  const [status, setStatus] = useState(getModelStatus());
  const [isLoading, setIsLoading] = useState(false);
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [benchmarkResult, setBenchmarkResult] = useState<{ avgInferenceMs: number; iterations: number } | null>(null);

  useEffect(() => {
    setStatus(getModelStatus());
  }, []);

  const handleLoadModel = async () => {
    setIsLoading(true);
    try {
      await loadModel();
      setStatus(getModelStatus());
      toast({
        title: "Model Loaded",
        description: "TensorFlow.js model loaded successfully."
      });
    } catch (error) {
      toast({
        title: "Load Failed",
        description: "Could not load the model. Using mock predictions.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBenchmark = async () => {
    if (!status.loaded) {
      toast({
        title: "Model Not Loaded",
        description: "Please load the model first.",
        variant: "destructive"
      });
      return;
    }

    setIsBenchmarking(true);
    try {
      const result = await benchmarkModel();
      setBenchmarkResult(result);
      toast({
        title: "Benchmark Complete",
        description: `Average inference: ${result.avgInferenceMs.toFixed(2)}ms`
      });
    } catch (error) {
      toast({
        title: "Benchmark Failed",
        description: "Could not benchmark the model.",
        variant: "destructive"
      });
    } finally {
      setIsBenchmarking(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-bold">Model Status</h1>
        <p className="text-muted-foreground">
          TensorFlow.js model information and performance metrics
        </p>
      </div>

      {/* Model Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Model Information
          </CardTitle>
          <CardDescription>Current model configuration and status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Status</span>
            {status.loaded ? (
              <Badge className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Loaded
              </Badge>
            ) : (
              <Badge variant="secondary" className="gap-1">
                <AlertCircle className="h-3 w-3" />
                Using Mock Predictions
              </Badge>
            )}
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Backend</span>
            <Badge variant="outline">{status.backend || "N/A"}</Badge>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Model Version</span>
            <span className="text-sm text-muted-foreground">1.0.0 (Demo)</span>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Input Size</span>
            <span className="text-sm text-muted-foreground">224 x 224 x 3</span>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Output Targets</span>
            <span className="text-sm text-muted-foreground">5 biomass values</span>
          </div>

          {status.error && (
            <>
              <Separator />
              <div className="space-y-2">
                <span className="text-sm font-medium text-destructive">Error</span>
                <p className="text-xs text-muted-foreground">{status.error}</p>
              </div>
            </>
          )}

          <div className="pt-2">
            <Button 
              onClick={handleLoadModel} 
              disabled={isLoading || status.loaded}
              className="w-full"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {status.loaded ? "Model Loaded" : "Load Model"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Performance Benchmark Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Performance Benchmark
          </CardTitle>
          <CardDescription>Test model inference speed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {benchmarkResult ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Inference Time</span>
                <Badge variant="outline" className="text-base">
                  {benchmarkResult.avgInferenceMs.toFixed(2)}ms
                </Badge>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Test Iterations</span>
                <span className="text-sm text-muted-foreground">{benchmarkResult.iterations}</span>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Performance Rating</span>
                <Badge variant={benchmarkResult.avgInferenceMs < 100 ? "default" : "secondary"}>
                  {benchmarkResult.avgInferenceMs < 50 ? "Excellent" : 
                   benchmarkResult.avgInferenceMs < 100 ? "Good" : 
                   benchmarkResult.avgInferenceMs < 200 ? "Fair" : "Slow"}
                </Badge>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              Run benchmark to see performance metrics
            </p>
          )}

          <div className="pt-2">
            <Button 
              onClick={handleBenchmark}
              disabled={!status.loaded || isBenchmarking}
              variant="outline"
              className="w-full"
            >
              {isBenchmarking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isBenchmarking ? "Running Benchmark..." : "Run Benchmark"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <div className="space-y-3 text-sm">
            <p className="font-medium">About the Model</p>
            <p className="text-muted-foreground">
              The biomass prediction model uses TensorFlow.js for on-device machine learning. 
              When a trained model is available, it will be loaded automatically. Otherwise, 
              mock predictions are used for demonstration purposes.
            </p>
            <p className="text-muted-foreground">
              To use a real model, place your converted TensorFlow.js model files in the 
              <code className="mx-1 rounded bg-muted px-1 py-0.5">/public/models/biomass-model/</code> 
              directory.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
