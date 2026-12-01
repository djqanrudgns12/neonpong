/**
 * Client-side Local Cache Database (No external DB server required).
 * Uses a 3-tier strategy:
 *  1. In-memory write-through Map for zero-latency reads during gameplay
 *  2. localStorage for synchronous persistence across reloads
 *  3. IndexedDB async mirror for durable client-side recovery
 */

const IDB_NAME = 'neon_pong_local_cache_v1';
const IDB_STORE = 'kv_store';

type CacheListener = (key: string) => void;

export class LocalCacheDatabase {
  private memoryCache = new Map<string, unknown>();
  private listeners = new Set<CacheListener>();
  private idbPromise: Promise<IDBDatabase | null> | null = null;
  private indexedDbActive = false;
  private lastSyncedAt: string | null = null;
  private storageListenerBound = false;
  private readonly watchedKeys: string[];

  constructor(watchedKeys: string[]) {
    this.watchedKeys = watchedKeys;
    this.bindCrossTabSync();
  }

  private bindCrossTabSync(): void {
    if (this.storageListenerBound || typeof window === 'undefined') return;
    this.storageListenerBound = true;

    window.addEventListener('storage', (event) => {
      if (!event.key || !this.watchedKeys.includes(event.key)) return;
      if (event.newValue === null) {
        this.memoryCache.delete(event.key);
      } else {
        try {
          this.memoryCache.set(event.key, JSON.parse(event.newValue));
        } catch {
          this.memoryCache.delete(event.key);
        }
      }
      this.lastSyncedAt = new Date().toISOString();
      this.notify(event.key);
    });
  }

  private openIDB(): Promise<IDBDatabase | null> {
    if (this.idbPromise) return this.idbPromise;
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      return Promise.resolve(null);
    }

    this.idbPromise = new Promise((resolve) => {
      try {
        const request = window.indexedDB.open(IDB_NAME, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        request.onsuccess = () => {
          this.indexedDbActive = true;
          resolve(request.result);
        };
        request.onerror = () => {
          this.indexedDbActive = false;
          resolve(null);
        };
      } catch {
        this.indexedDbActive = false;
        resolve(null);
      }
    });

    return this.idbPromise;
  }

  subscribe(listener: CacheListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(key: string): void {
    for (const listener of this.listeners) {
      listener(key);
    }
  }

  get<T>(key: string): T | null {
    if (this.memoryCache.has(key)) {
      return structuredClone(this.memoryCache.get(key) as T);
    }

    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw !== null) {
          const parsed = JSON.parse(raw) as T;
          this.memoryCache.set(key, parsed);
          return structuredClone(parsed);
        }
      } catch {
        // Ignore malformed localStorage entries and fall back to defaults
      }
    }

    return null;
  }

  set<T>(key: string, value: T): void {
    const cloned = structuredClone(value);
    this.memoryCache.set(key, cloned);
    this.lastSyncedAt = new Date().toISOString();

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(key, JSON.stringify(cloned));
      } catch (e) {
        console.warn('LocalStorage write failed, keeping in-memory/IndexedDB cache:', e);
      }
    }

    void this.writeToIDB(key, cloned);
    this.notify(key);
  }

  remove(key: string): void {
    this.memoryCache.delete(key);
    this.lastSyncedAt = new Date().toISOString();

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Ignore storage removal errors
      }
    }

    void this.deleteFromIDB(key);
    this.notify(key);
  }

  clearAll(): void {
    for (const key of this.watchedKeys) {
      this.memoryCache.delete(key);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.removeItem(key);
        } catch {
          // Ignore storage removal errors
        }
      }
    }
    this.lastSyncedAt = new Date().toISOString();
    void this.clearIDB();
    for (const key of this.watchedKeys) {
      this.notify(key);
    }
  }

  /**
   * Restores keys from IndexedDB mirror if localStorage was wiped while IDB survived.
   * Returns true if any key was restored from IndexedDB.
   */
  async hydrateFromMirror(): Promise<boolean> {
    const db = await this.openIDB();
    if (!db) return false;

    let restoredAny = false;

    await Promise.all(
      this.watchedKeys.map(
        (key) =>
          new Promise<void>((resolve) => {
            try {
              const tx = db.transaction(IDB_STORE, 'readonly');
              const store = tx.objectStore(IDB_STORE);
              const req = store.get(key);

              req.onsuccess = () => {
                const mirrorValue = req.result;
                const localExists =
                  typeof window !== 'undefined' && window.localStorage.getItem(key) !== null;

                if (!localExists && mirrorValue !== undefined) {
                  this.memoryCache.set(key, mirrorValue);
                  if (typeof window !== 'undefined') {
                    try {
                      window.localStorage.setItem(key, JSON.stringify(mirrorValue));
                    } catch {
                      // Ignore localStorage quota failure
                    }
                  }
                  restoredAny = true;
                } else if (localExists && mirrorValue === undefined) {
                  const localVal = this.get(key);
                  if (localVal !== null) {
                    void this.writeToIDB(key, localVal);
                  }
                }
                resolve();
              };
              req.onerror = () => resolve();
            } catch {
              resolve();
            }
          })
      )
    );

    if (restoredAny) {
      this.lastSyncedAt = new Date().toISOString();
      for (const key of this.watchedKeys) {
        this.notify(key);
      }
    }

    return restoredAny;
  }

  getStats(matchHistoryCount: number): {
    mode: 'LOCAL_CACHE_ONLY';
    indexedDbMirrorActive: boolean;
    matchHistoryCount: number;
    estimatedBytes: number;
    lastSyncedAt: string | null;
  } {
    let estimatedBytes = 0;
    if (typeof window !== 'undefined') {
      for (const key of this.watchedKeys) {
        try {
          const raw = window.localStorage.getItem(key);
          if (raw) {
            estimatedBytes += raw.length * 2;
          }
        } catch {
          // ignore
        }
      }
    }

    return {
      mode: 'LOCAL_CACHE_ONLY',
      indexedDbMirrorActive: this.indexedDbActive,
      matchHistoryCount,
      estimatedBytes,
      lastSyncedAt: this.lastSyncedAt
    };
  }

  private async writeToIDB(key: string, value: unknown): Promise<void> {
    const db = await this.openIDB();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  private async deleteFromIDB(key: string): Promise<void> {
    const db = await this.openIDB();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  private async clearIDB(): Promise<void> {
    const db = await this.openIDB();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
}
