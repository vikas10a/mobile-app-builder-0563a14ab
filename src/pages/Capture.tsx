import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Camera, FlipHorizontal, Zap, ZapOff, Image as ImageIcon, X } from "lucide-react";
import { useCamera } from "@/hooks/useCamera";
import { useToast } from "@/hooks/use-toast";

export default function Capture() {
  const navigate = useNavigate();
  const [flash, setFlash] = useState(false);
  const { toast } = useToast();
  const {
    videoRef,
    stream,
    error,
    isLoading,
    facingMode,
    startCamera,
    stopCamera,
    captureImage,
    switchCamera
  } = useCamera();

  useEffect(() => {
    startCamera();
  }, []);

  useEffect(() => {
    if (error) {
      toast({
        title: "Camera Error",
        description: error,
        variant: "destructive"
      });
    }
  }, [error, toast]);

  const handleCapture = () => {
    const imageData = captureImage();
    if (imageData) {
      // Store captured image in sessionStorage to pass to prediction form
      sessionStorage.setItem("capturedImage", imageData);
      stopCamera();
      navigate("/prediction-form");
    } else {
      toast({
        title: "Capture Failed",
        description: "Unable to capture image. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleCancel = () => {
    stopCamera();
    navigate("/dashboard");
  };

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col bg-black">
      {/* Camera Viewfinder */}
      <div className="relative flex-1 bg-black">
        {stream ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />

            {/* Framing Guide Overlay */}
            <div className="absolute inset-0 flex items-center justify-center p-8 pointer-events-none">
              <div className="aspect-square w-full max-w-sm border-4 border-dashed border-white/50 rounded-lg" />
            </div>

            {/* Top Controls */}
            <div className="absolute top-4 left-4 right-4 flex justify-between gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCancel}
                className="rounded-full bg-black/50 backdrop-blur text-white hover:bg-black/70"
              >
                <X className="h-5 w-5" />
              </Button>

              <div className="flex gap-2">
                <Button
                  size="icon"
                  variant="secondary"
                  onClick={() => setFlash(!flash)}
                  className="rounded-full bg-black/50 backdrop-blur"
                >
                  {flash ? <Zap className="h-5 w-5" /> : <ZapOff className="h-5 w-5" />}
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  onClick={switchCamera}
                  className="rounded-full bg-black/50 backdrop-blur"
                >
                  <FlipHorizontal className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Instructions */}
            <div className="absolute bottom-24 left-0 right-0 flex justify-center pointer-events-none">
              <div className="bg-black/70 backdrop-blur px-4 py-2 rounded-full">
                <p className="text-white text-sm">Position camera directly above pasture</p>
              </div>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white">
              {isLoading ? (
                <>
                  <Camera className="mx-auto mb-4 h-16 w-16 opacity-50 animate-pulse" />
                  <p className="text-sm opacity-75">Starting camera...</p>
                </>
              ) : error ? (
                <>
                  <Camera className="mx-auto mb-4 h-16 w-16 opacity-50" />
                  <p className="text-sm opacity-75 mb-4">{error}</p>
                  <Button onClick={startCamera} variant="secondary">
                    Try Again
                  </Button>
                </>
              ) : (
                <>
                  <Camera className="mx-auto mb-4 h-16 w-16 opacity-50" />
                  <p className="text-sm opacity-75">Initializing camera...</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="bg-black/90 p-6 backdrop-blur">
        <div className="container mx-auto flex items-center justify-center gap-8">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => navigate("/upload")}
            className="h-12 w-12 text-white hover:bg-white/10"
            disabled={!stream}
          >
            <ImageIcon className="h-6 w-6" />
          </Button>

          <Button
            size="icon"
            onClick={handleCapture}
            disabled={!stream || isLoading}
            className="h-16 w-16 rounded-full bg-white hover:bg-white/90 disabled:opacity-50"
          >
            <div className="h-14 w-14 rounded-full border-4 border-black" />
          </Button>

          <div className="h-12 w-12" /> {/* Spacer for symmetry */}
        </div>
      </div>
    </div>
  );
}

