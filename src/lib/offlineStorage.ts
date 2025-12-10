// IndexedDB utilities for offline storage
const DB_NAME = 'Image2BiomassDB';
const DB_VERSION = 1;

export interface OfflinePrediction {
  id: string;
  imageData: string;
  imageBlob?: Blob;
  prediction: {
    dry_green_g: number;
    dry_dead_g: number;
    dry_clover_g: number;
    gdm_g: number;
    dry_total_g: number;
    confidence_score: number;
    processing_time_ms: number;
  };
  metadata: {
    ndvi?: number;
    height?: number;
    location?: string;
    weather?: string;
    notes?: string;
    measurementDate?: string;
  };
  timestamp: number;
  synced: boolean;
}

export interface OfflineImage {
  id: string;
  imageData: string;
  imageBlob: Blob;
  timestamp: number;
}

// Initialize IndexedDB
export async function initDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Create object stores
      if (!db.objectStoreNames.contains('predictions')) {
        const predictionStore = db.createObjectStore('predictions', { keyPath: 'id' });
        predictionStore.createIndex('synced', 'synced', { unique: false });
        predictionStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      if (!db.objectStoreNames.contains('images')) {
        const imageStore = db.createObjectStore('images', { keyPath: 'id' });
        imageStore.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

// Save prediction offline
export async function saveOfflinePrediction(prediction: OfflinePrediction): Promise<void> {
  const db = await initDB();
  const transaction = db.transaction(['predictions'], 'readwrite');
  const store = transaction.objectStore('predictions');

  return new Promise((resolve, reject) => {
    const request = store.put(prediction);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Get all unsynced predictions
export async function getUnsyncedPredictions(): Promise<OfflinePrediction[]> {
  const db = await initDB();
  const transaction = db.transaction(['predictions'], 'readonly');
  const store = transaction.objectStore('predictions');

  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => {
      const allPredictions = request.result || [];
      // Filter unsynced predictions in JavaScript instead of using IDBKeyRange
      const unsynced = allPredictions.filter((p: OfflinePrediction) => p.synced === false);
      resolve(unsynced);
    };
    request.onerror = () => reject(request.error);
  });
}

// Get all predictions (synced and unsynced)
export async function getAllOfflinePredictions(): Promise<OfflinePrediction[]> {
  const db = await initDB();
  const transaction = db.transaction(['predictions'], 'readonly');
  const store = transaction.objectStore('predictions');

  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

// Mark prediction as synced
export async function markPredictionSynced(id: string): Promise<void> {
  const db = await initDB();
  const transaction = db.transaction(['predictions'], 'readwrite');
  const store = transaction.objectStore('predictions');

  return new Promise((resolve, reject) => {
    const getRequest = store.get(id);
    
    getRequest.onsuccess = () => {
      const prediction = getRequest.result;
      if (prediction) {
        prediction.synced = true;
        const putRequest = store.put(prediction);
        putRequest.onsuccess = () => resolve();
        putRequest.onerror = () => reject(putRequest.error);
      } else {
        resolve();
      }
    };
    
    getRequest.onerror = () => reject(getRequest.error);
  });
}

// Delete synced predictions older than 7 days
export async function cleanupSyncedPredictions(): Promise<void> {
  const db = await initDB();
  const transaction = db.transaction(['predictions'], 'readwrite');
  const store = transaction.objectStore('predictions');
  const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);

  return new Promise((resolve, reject) => {
    const request = store.openCursor();
    
    request.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest).result;
      if (cursor) {
        const prediction = cursor.value as OfflinePrediction;
        if (prediction.synced && prediction.timestamp < sevenDaysAgo) {
          cursor.delete();
        }
        cursor.continue();
      } else {
        resolve();
      }
    };
    
    request.onerror = () => reject(request.error);
  });
}

// Save image offline
export async function saveOfflineImage(image: OfflineImage): Promise<void> {
  const db = await initDB();
  const transaction = db.transaction(['images'], 'readwrite');
  const store = transaction.objectStore('images');

  return new Promise((resolve, reject) => {
    const request = store.put(image);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Delete offline image
export async function deleteOfflineImage(id: string): Promise<void> {
  const db = await initDB();
  const transaction = db.transaction(['images'], 'readwrite');
  const store = transaction.objectStore('images');

  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Get database size estimate
export async function getStorageEstimate(): Promise<{ usage: number; quota: number; percentage: number }> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate();
    const usage = estimate.usage || 0;
    const quota = estimate.quota || 0;
    const percentage = quota > 0 ? (usage / quota) * 100 : 0;
    return { usage, quota, percentage };
  }
  return { usage: 0, quota: 0, percentage: 0 };
}

// Clear all offline data
export async function clearAllOfflineData(): Promise<void> {
  const db = await initDB();
  const transaction = db.transaction(['predictions', 'images'], 'readwrite');
  
  const predictionStore = transaction.objectStore('predictions');
  const imageStore = transaction.objectStore('images');

  return new Promise((resolve, reject) => {
    const clearPredictions = predictionStore.clear();
    const clearImages = imageStore.clear();
    
    let completedCount = 0;
    const checkComplete = () => {
      completedCount++;
      if (completedCount === 2) resolve();
    };
    
    clearPredictions.onsuccess = checkComplete;
    clearImages.onsuccess = checkComplete;
    clearPredictions.onerror = () => reject(clearPredictions.error);
    clearImages.onerror = () => reject(clearImages.error);
  });
}
