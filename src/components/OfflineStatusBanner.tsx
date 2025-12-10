import { AlertCircle, Wifi, WifiOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useOfflineSync } from "@/contexts/OfflineSyncContext";

export default function OfflineStatusBanner() {
  const { isOnline, isSyncing, pendingCount, syncNow } = useOfflineSync();

  if (isOnline && pendingCount === 0) return null;

  return (
    <Alert variant={isOnline ? "default" : "destructive"} className="mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isOnline ? (
            <Wifi className="h-4 w-4" />
          ) : (
            <WifiOff className="h-4 w-4" />
          )}
          <AlertDescription>
            {isOnline ? (
              <>
                {pendingCount > 0 && (
                  <span>
                    {pendingCount} prediction{pendingCount !== 1 ? 's' : ''} pending sync
                  </span>
                )}
              </>
            ) : (
              <span>You're offline. Predictions will be saved locally.</span>
            )}
          </AlertDescription>
        </div>
        
        {isOnline && pendingCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={syncNow}
            disabled={isSyncing}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing...' : 'Sync Now'}
          </Button>
        )}
      </div>
    </Alert>
  );
}
