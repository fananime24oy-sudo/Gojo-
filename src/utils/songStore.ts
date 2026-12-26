/**
 * Tiny IndexedDB helper to persist a user's uploaded birthday song
 * across browser reloads without hitting localStorage's 5MB limit.
 */

export interface StoredSong {
  name: string;
  type: string;
  blob: Blob;
  updatedAt: number;
}

const DB_NAME = 'birthday_surprise_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'songs';
const SONG_KEY = 'custom_track';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open media store'));
  });
}

export async function saveCustomSong(file: File): Promise<StoredSong> {
  const entry: StoredSong = {
    name: file.name.slice(0, 80),
    type: file.type || 'audio/mpeg',
    blob: file,
    updatedAt: Date.now(),
  };

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(entry, SONG_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save song'));
    });
    db.close();
  } catch {
    // Graceful fallback: caller still plays the in-memory Blob for the session
  }

  return entry;
}

export async function loadCustomSong(): Promise<StoredSong | null> {
  try {
    const db = await openDb();
    const result = await new Promise<StoredSong | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(SONG_KEY);
      req.onsuccess = () => resolve((req.result as StoredSong | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('Failed to read song'));
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export async function clearCustomSong(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(SONG_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete song'));
    });
    db.close();
  } catch {
    // Ignore cleanup errors gracefully
  }
}
