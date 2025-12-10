import { Loader2, Leaf, Sparkles } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";

export default function PredictionLoadingAnimation() {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(0);

  const stages = [
    { label: "Preprocessing image...", icon: Leaf },
    { label: "Running AI analysis...", icon: Sparkles },
    { label: "Calculating biomass...", icon: Loader2 },
    { label: "Finalizing results...", icon: Sparkles }
  ];

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 100;
        return prev + 2;
      });
    }, 30);

    const stageInterval = setInterval(() => {
      setStage(prev => (prev + 1) % stages.length);
    }, 1500);

    return () => {
      clearInterval(progressInterval);
      clearInterval(stageInterval);
    };
  }, []);

  const CurrentIcon = stages[stage].icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6 space-y-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="absolute inset-0 animate-ping opacity-20">
                <div className="h-16 w-16 rounded-full bg-primary" />
              </div>
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <CurrentIcon className="h-8 w-8 text-primary animate-pulse" />
              </div>
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="font-heading text-lg font-semibold">
                Analyzing Pasture Image
              </h3>
              <p className="text-sm text-muted-foreground">
                {stages[stage].label}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-center text-muted-foreground">
              {Math.round(progress)}% complete
            </p>
          </div>

          <div className="space-y-1 text-xs text-muted-foreground">
            <p>• Using TensorFlow.js for on-device processing</p>
            <p>• Your data stays private and secure</p>
            <p>• No internet required for predictions</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
