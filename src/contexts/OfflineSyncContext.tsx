import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  getUnsyncedPredictions,
  markPredictionSynced,
  cleanupSyncedPredictions,
  type OfflinePrediction
} from '@/lib/offlineStorage';

interface OfflineSyncContextType {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  syncNow: () => Promise<void>;
  lastSyncTime: Date | null;
}

const OfflineSyncContext = createContext<OfflineSyncContextType | undefined>(undefined);

export function OfflineSyncProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  // Update pending count periodically
  useEffect(() => {
    const updatePendingCount = async () => {
      try {
        const unsynced = await getUnsyncedPredictions();
        setPendingCount(unsynced.length);
      } catch (error) {
        console.error('Failed to get pending count:', error);
      }
    };

    updatePendingCount();
    const interval = setInterval(updatePendingCount, 30000); // Check every 30s

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast({
        title: "Back Online",
        description: "Connection restored. Syncing data...",
      });
      syncNow();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast({
        title: "Offline Mode",
        description: "You're offline. Data will be saved locally and synced later.",
        variant: "destructive"
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Auto-sync on mount if online
    if (isOnline) {
      syncNow();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const syncPrediction = async (prediction: OfflinePrediction): Promise<boolean> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Upload image to Supabase Storage
      let imageUrl = prediction.imageData;
      if (prediction.imageBlob) {
        const fileName = `${user.id}/${Date.now()}.jpg`;
        const { error: uploadError } = await supabase.storage
          .from('images-raw')
          .upload(fileName, prediction.imageBlob);
        
        if (uploadError) throw uploadError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('images-raw')
          .getPublicUrl(fileName);
        imageUrl = publicUrl;
      }

      // Insert image record
      const { data: imageData, error: imageError } = await supabase
        .from('images')
        .insert({
          user_id: user.id,
          raw_image_url: imageUrl,
          file_size: prediction.imageBlob?.size || 0,
          mime_type: prediction.imageBlob?.type || 'image/jpeg'
        })
        .select()
        .single();

      if (imageError) throw imageError;

      // Insert metadata if exists
      let metadataId = null;
      if (prediction.metadata && Object.keys(prediction.metadata).length > 0) {
        const { data: metadataData, error: metadataError } = await supabase
          .from('metadata_inputs')
          .insert({
            image_id: imageData.id,
            ndvi_value: prediction.metadata.ndvi,
            pasture_height_cm: prediction.metadata.height,
            location_name: prediction.metadata.location,
            weather_condition: prediction.metadata.weather,
            notes: prediction.metadata.notes,
            measurement_date: prediction.metadata.measurementDate
          })
          .select()
          .single();

        if (metadataError) throw metadataError;
        metadataId = metadataData.id;
      }

      // Insert prediction
      const { error: predictionError } = await supabase
        .from('predictions')
        .insert({
          image_id: imageData.id,
          metadata_input_id: metadataId,
          dry_green_g: prediction.prediction.dry_green_g,
          dry_dead_g: prediction.prediction.dry_dead_g,
          dry_clover_g: prediction.prediction.dry_clover_g,
          gdm_g: prediction.prediction.gdm_g,
          dry_total_g: prediction.prediction.dry_total_g,
          confidence_score: prediction.prediction.confidence_score,
          processing_time_ms: prediction.prediction.processing_time_ms,
          model_version: '1.0.0'
        });

      if (predictionError) throw predictionError;

      return true;
    } catch (error) {
      console.error('Failed to sync prediction:', error);
      return false;
    }
  };

  const syncNow = async () => {
    if (!isOnline || isSyncing) return;
    
    setIsSyncing(true);
    try {
      const unsyncedPredictions = await getUnsyncedPredictions();
      
      if (unsyncedPredictions.length === 0) {
        setLastSyncTime(new Date());
        return;
      }

      let successCount = 0;
      let failCount = 0;

      for (const prediction of unsyncedPredictions) {
        const success = await syncPrediction(prediction);
        if (success) {
          await markPredictionSynced(prediction.id);
          successCount++;
        } else {
          failCount++;
        }
      }

      // Update pending count
      const remaining = await getUnsyncedPredictions();
      setPendingCount(remaining.length);
      setLastSyncTime(new Date());

      // Clean up old synced predictions
      await cleanupSyncedPredictions();

      if (failCount === 0) {
        toast({
          title: "Sync Complete",
          description: `Successfully synced ${successCount} prediction${successCount !== 1 ? 's' : ''}.`,
        });
      } else {
        toast({
          title: "Partial Sync",
          description: `Synced ${successCount}, failed ${failCount}. Will retry later.`,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Sync failed:', error);
      toast({
        title: "Sync Failed",
        description: "Could not sync offline data. Will retry later.",
        variant: "destructive"
      });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <OfflineSyncContext.Provider value={{ isOnline, isSyncing, pendingCount, syncNow, lastSyncTime }}>
      {children}
    </OfflineSyncContext.Provider>
  );
}

export function useOfflineSync() {
  const context = useContext(OfflineSyncContext);
  if (context === undefined) {
    throw new Error('useOfflineSync must be used within an OfflineSyncProvider');
  }
  return context;
}
