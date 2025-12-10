import { createContext, useContext, useState, ReactNode } from "react";

interface PredictionData {
  imageData: string | null;
  ndvi?: number;
  height?: number;
  location?: string;
  date?: Date;
  weather?: string;
  notes?: string;
}

interface PredictionResult {
  id: string;
  dry_green_g: number;
  dry_dead_g: number;
  dry_clover_g: number;
  gdm_g: number;
  dry_total_g: number;
  confidence_score: number;
  timestamp: Date;
}

interface PredictionContextType {
  currentPrediction: PredictionData | null;
  setCurrentPrediction: (data: PredictionData) => void;
  predictionResult: PredictionResult | null;
  setPredictionResult: (result: PredictionResult) => void;
  clearPrediction: () => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
}

const PredictionContext = createContext<PredictionContextType | undefined>(undefined);

export function PredictionProvider({ children }: { children: ReactNode }) {
  const [currentPrediction, setCurrentPrediction] = useState<PredictionData | null>(null);
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const clearPrediction = () => {
    setCurrentPrediction(null);
    setPredictionResult(null);
    setIsProcessing(false);
  };

  return (
    <PredictionContext.Provider
      value={{
        currentPrediction,
        setCurrentPrediction,
        predictionResult,
        setPredictionResult,
        clearPrediction,
        isProcessing,
        setIsProcessing,
      }}
    >
      {children}
    </PredictionContext.Provider>
  );
}

export function usePrediction() {
  const context = useContext(PredictionContext);
  if (context === undefined) {
    throw new Error("usePrediction must be used within a PredictionProvider");
  }
  return context;
}
