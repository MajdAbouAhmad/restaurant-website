export const STORAGE_PREFIX = 'omb:v1:';

export const STORAGE_KEYS = {
  meta: `${STORAGE_PREFIX}meta`,
  catalog: `${STORAGE_PREFIX}catalog`,
  account: `${STORAGE_PREFIX}account`,
  cart: `${STORAGE_PREFIX}cart`,
  images: `${STORAGE_PREFIX}images`,
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export const ALL_STORAGE_KEYS = Object.values(STORAGE_KEYS);
