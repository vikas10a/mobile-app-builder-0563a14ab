import { WifiOff, RefreshCw, Database, CloudOff, Leaf, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useOfflineSync } from "@/contexts/OfflineSyncContext";
import { useEffect, useState } from "react";
import { 
  getAllOfflinePredictions, 
  getStorageEstimate, 
  clearAllOfflineData,
  type OfflinePrediction 
} from "@/lib/offlineStorage";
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

export default function Offline() {
  const { isOnline, isSyncing, pendingCount, syncNow, lastSyncTime } = useOfflineSync();
  const { toast } = useToast();
  const [predictions, setPredictions] = useState<OfflinePrediction[]>([]);
  const [storage, setStorage] = useState({ usage: 0, quota: 0, percentage: 0 });

  useEffect(() => {
    loadOfflineData();
  }, [pendingCount]);

  const loadOfflineData = async () => {
    try {
      const allPredictions = await getAllOfflinePredictions();
      setPredictions(allPredictions);
      
      const estimate = await getStorageEstimate();
      setStorage(estimate);
    } catch (error) {
      console.error('Failed to load offline data:', error);
    }
  };

  const handleClearData = async () => {
    try {
      await clearAllOfflineData();
      setPredictions([]);
      toast({
        title: "Data Cleared",
        description: "All offline data has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear offline data.",
        variant: "destructive"
      });
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-bold flex items-center gap-2">
          {isOnline ? <Database className="h-8 w-8" /> : <WifiOff className="h-8 w-8" />}
          Offline Mode
        </h1>
        <p className="text-muted-foreground">
          Manage offline predictions and sync status
        </p>
      </div>

      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Offline Status
          </CardTitle>
          <CardDescription>
            Your connection status and pending sync operations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Connection</span>
            <Badge variant={isOnline ? "default" : "secondary"}>
              {isOnline ? "Online" : "Offline"}
            </Badge>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Pending Sync</span>
            <Badge variant="outline">{pendingCount}</Badge>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Total Stored</span>
            <span className="text-sm text-muted-foreground">{predictions.length} predictions</span>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Sync Status</span>
            <Badge variant={isSyncing ? "default" : "outline"}>
              {isSyncing ? "Syncing..." : "Ready"}
            </Badge>
          </div>

          {lastSyncTime && (
            <>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Last Sync</span>
                <span className="text-sm text-muted-foreground">
                  {lastSyncTime.toLocaleTimeString()}
                </span>
              </div>
            </>
          )}

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Storage Used</span>
              <span className="text-muted-foreground">
                {formatBytes(storage.usage)} / {formatBytes(storage.quota)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div 
                className="h-full bg-primary transition-all"
                style={{ width: `${Math.min(storage.percentage, 100)}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {storage.percentage.toFixed(1)}% of available storage
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Queued Predictions */}
      {predictions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="h-5 w-5" />
              Offline Predictions
            </CardTitle>
            <CardDescription>
              Predictions saved locally on your device
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {predictions.slice(0, 10).map((pred) => (
                <div key={pred.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden rounded-md bg-muted">
                      <img 
                        src={pred.imageData} 
                        alt="Prediction thumbnail"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        GDM: {pred.prediction.gdm_g}g
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(pred.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant={pred.synced ? "default" : "secondary"}>
                    {pred.synced ? "Synced" : "Pending"}
                  </Badge>
                </div>
              ))}
              {predictions.length > 10 && (
                <p className="text-center text-sm text-muted-foreground">
                  And {predictions.length - 10} more...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Capabilities Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CloudOff className="h-5 w-5" />
            Offline Capabilities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-primary">✓</span>
              <span>Capture and upload images</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">✓</span>
              <span>Run biomass predictions locally</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">✓</span>
              <span>Save predictions to device storage</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">✓</span>
              <span>Auto-sync when connection is restored</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-muted-foreground">✗</span>
              <span className="text-muted-foreground">Access cloud historical predictions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-muted-foreground">✗</span>
              <span className="text-muted-foreground">Share predictions</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="space-y-3">
        {isOnline && pendingCount > 0 && (
          <Button
            onClick={syncNow}
            disabled={isSyncing}
            className="w-full"
            size="lg"
          >
            <RefreshCw className={`mr-2 h-5 w-5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing...' : `Sync ${pendingCount} Prediction${pendingCount !== 1 ? 's' : ''}`}
          </Button>
        )}

        {predictions.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="w-full gap-2">
                <Trash2 className="h-4 w-4" />
                Clear Offline Data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear All Offline Data?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will delete all offline predictions from your device. 
                  Unsynced predictions will be lost. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearData}>
                  Clear Data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}
