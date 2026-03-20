import { Injectable } from '@angular/core';

/**
 * Model Cache Service
 *
 * Provides IndexedDB-based caching for 3D model files downloaded from Trimble Connect.
 * This significantly speeds up model loading for previously viewed models.
 *
 * Cache is keyed by fileId + versionId to ensure we always have the correct version.
 */
@Injectable({ providedIn: 'root' })
export class ModelCacheService {
  private readonly DB_NAME = 'fabui-model-cache';
  private readonly STORE_NAME = 'models';
  private readonly DB_VERSION = 1;
  private db: IDBDatabase | null = null;
  private dbPromise: Promise<IDBDatabase> | null = null;

  /**
   * Initialize the IndexedDB database
   */
  private async getDB(): Promise<IDBDatabase> {
    if (this.db) {
      return this.db;
    }

    if (this.dbPromise) {
      return this.dbPromise;
    }

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onerror = () => {
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create the models object store
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const store = db.createObjectStore(this.STORE_NAME, { keyPath: 'cacheKey' });
          store.createIndex('fileId', 'fileId', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });

    return this.dbPromise;
  }

  /**
   * Generate a cache key from fileId and versionId
   */
  private getCacheKey(fileId: string, versionId?: string): string {
    return versionId ? `${fileId}_${versionId}` : fileId;
  }

  /**
   * Get a cached model if it exists
   * @param fileId - The Trimble Connect file ID
   * @param versionId - Optional version ID for cache invalidation
   * @returns The cached ArrayBuffer or null if not found
   */
  async get(fileId: string, versionId?: string): Promise<ArrayBuffer | null> {
    try {
      const db = await this.getDB();
      const cacheKey = this.getCacheKey(fileId, versionId);

      return new Promise((resolve) => {
        const transaction = db.transaction(this.STORE_NAME, 'readonly');
        const store = transaction.objectStore(this.STORE_NAME);
        const request = store.get(cacheKey);

        request.onsuccess = () => {
          const result = request.result;
          if (result && result.data) {
            resolve(result.data);
          } else {
            resolve(null);
          }
        };

        request.onerror = () => {
          resolve(null);
        };
      });
    } catch (error) {
      return null;
    }
  }

  /**
   * Store a model in the cache
   * @param fileId - The Trimble Connect file ID
   * @param versionId - Optional version ID
   * @param data - The model ArrayBuffer to cache
   * @param fileName - Optional file name for metadata
   */
  async set(fileId: string, versionId: string | undefined, data: ArrayBuffer, fileName?: string): Promise<void> {
    try {
      const db = await this.getDB();
      const cacheKey = this.getCacheKey(fileId, versionId);

      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.STORE_NAME, 'readwrite');
        const store = transaction.objectStore(this.STORE_NAME);

        const cacheEntry = {
          cacheKey,
          fileId,
          versionId,
          fileName,
          data,
          size: data.byteLength,
          timestamp: Date.now(),
        };

        const request = store.put(cacheEntry);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          reject(request.error);
        };
      });
    } catch (error) {
      // Swallow error - cache write failure is non-critical
    }
  }

  /**
   * Remove a specific model from the cache
   * @param fileId - The Trimble Connect file ID
   * @param versionId - Optional version ID
   */
  async remove(fileId: string, versionId?: string): Promise<void> {
    try {
      const db = await this.getDB();
      const cacheKey = this.getCacheKey(fileId, versionId);

      return new Promise((resolve) => {
        const transaction = db.transaction(this.STORE_NAME, 'readwrite');
        const store = transaction.objectStore(this.STORE_NAME);
        const request = store.delete(cacheKey);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          resolve();
        };
      });
    } catch (error) {
      // Swallow error - cache removal failure is non-critical
    }
  }

  /**
   * Clear all cached models
   */
  async clear(): Promise<void> {
    try {
      const db = await this.getDB();

      return new Promise((resolve) => {
        const transaction = db.transaction(this.STORE_NAME, 'readwrite');
        const store = transaction.objectStore(this.STORE_NAME);
        const request = store.clear();

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          resolve();
        };
      });
    } catch (error) {
      // Swallow error - cache clear failure is non-critical
    }
  }

  /**
   * Get cache statistics
   * @returns Object with cache statistics
   */
  async getStats(): Promise<{
    count: number;
    totalSize: number;
    entries: Array<{ fileId: string; fileName?: string; size: number; timestamp: number }>;
  }> {
    try {
      const db = await this.getDB();

      return new Promise((resolve) => {
        const transaction = db.transaction(this.STORE_NAME, 'readonly');
        const store = transaction.objectStore(this.STORE_NAME);
        const request = store.getAll();

        request.onsuccess = () => {
          const entries = request.result || [];
          const totalSize = entries.reduce((sum, entry) => sum + (entry.size || 0), 0);

          resolve({
            count: entries.length,
            totalSize,
            entries: entries.map((e) => ({
              fileId: e.fileId,
              fileName: e.fileName,
              size: e.size,
              timestamp: e.timestamp,
            })),
          });
        };

        request.onerror = () => {
          resolve({ count: 0, totalSize: 0, entries: [] });
        };
      });
    } catch (error) {
      return { count: 0, totalSize: 0, entries: [] };
    }
  }
}
