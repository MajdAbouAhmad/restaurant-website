import { create } from 'zustand';
import {
  imagesStateSchema,
  MAX_UPLOADS,
  type ImageRecord,
  type ImagesState,
} from '@/data/schema';
import { MESSAGES, storageErrorMessage } from '@/lib/messages';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { persistSlice, readSlice, resetImagesStorage } from '@/lib/storage/session';
import { useUIStore } from './ui';

interface ImagesStore {
  images: ImagesState;
  /**
   * Persist a new upload. `replaceId` names the upload it supersedes while a
   * dish edit is still unsaved, so replacing at the 6-photo cap is allowed;
   * the superseded record is cleaned up once the edit is saved or discarded.
   */
  add: (record: ImageRecord, replaceId?: string) => boolean;
  remove: (id: string) => void;
  replace: (images: ImagesState) => void;
  reset: () => void;
}

export const useImagesStore = create<ImagesStore>()((set, get) => {
  const save = (images: ImagesState): boolean => {
    const result = persistSlice(STORAGE_KEYS.images, images);
    if (!result.ok) {
      useUIStore
        .getState()
        .pushToast({ tone: 'error', message: storageErrorMessage(result.code) });
      return false;
    }
    set({ images });
    return true;
  };

  return {
    images: readSlice(STORAGE_KEYS.images, imagesStateSchema, () => ({})),
    add: (record, replaceId) => {
      const current = get().images;
      const replacing = replaceId !== undefined && replaceId in current;
      if (!replacing && Object.keys(current).length >= MAX_UPLOADS) {
        useUIStore.getState().pushToast({ tone: 'error', message: MESSAGES.tooManyUploads });
        return false;
      }
      return save({ ...current, [record.id]: record });
    },
    remove: (id) => {
      const images = { ...get().images };
      delete images[id];
      save(images);
    },
    replace: (images) => set({ images }),
    reset: () => {
      const images = resetImagesStorage();
      set({ images });
    },
  };
});
