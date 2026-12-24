import { STORAGE_PREFIX } from './keys';

export type StorageErrorCode = 'quota' | 'unavailable';

export class StorageWriteError extends Error {
  code: StorageErrorCode;

  constructor(code: StorageErrorCode, message: string) {
    super(message);
    this.name = 'StorageWriteError';
    this.code = code;
  }
}

const memory = new Map<string, string>();

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    const storage = window.sessionStorage;
    const probe = `${STORAGE_PREFIX}probe`;
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

const storage = getStorage();

/** False when the browser blocks sessionStorage (private mode, policy). */
export const isPersistentStorageAvailable = storage !== null;

export function readRaw(key: string): string | null {
  if (storage) {
    try {
      const value = storage.getItem(key);
      if (value !== null) return value;
    } catch {
      // fall through to memory
    }
  }
  return memory.get(key) ?? null;
}

export function writeRaw(key: string, value: string): void {
  if (storage) {
    try {
      storage.setItem(key, value);
      return;
    } catch (error) {
      const quota =
        error instanceof DOMException &&
        (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED');
      if (quota) {
        throw new StorageWriteError('quota', 'Demo storage is full.');
      }
      throw new StorageWriteError('unavailable', 'This browser is blocking local storage.');
    }
  }
  memory.set(key, value);
}

export function removeRaw(key: string): void {
  memory.delete(key);
  if (storage) {
    try {
      storage.removeItem(key);
    } catch {
      // ignore
    }
  }
}

/** Remove every key in the demo namespace, never anything else. */
export function clearNamespace(): void {
  memory.clear();
  if (!storage) return;
  try {
    const keys: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
    }
    for (const key of keys) storage.removeItem(key);
  } catch {
    // ignore — memory is already clear
  }
}

/** Approximate bytes used by the demo namespace (UTF-16 code units). */
export function usageBytes(): number {
  if (storage) {
    let total = 0;
    try {
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (!key?.startsWith(STORAGE_PREFIX)) continue;
        total += key.length + (storage.getItem(key)?.length ?? 0);
      }
      return total * 2;
    } catch {
      // fall through
    }
  }
  let total = 0;
  for (const [key, value] of memory) {
    if (key.startsWith(STORAGE_PREFIX)) total += key.length + value.length;
  }
  return total * 2;
}
