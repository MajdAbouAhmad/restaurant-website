import { useRef, useState, type ClipboardEvent, type DragEvent } from 'react';
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { MAX_UPLOADS, type AssetRef } from '@/data/schema';
import { AssetImage } from '@/components/ui/AssetImage';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { newId } from '@/lib/id';
import { formatBytes, processImageFile } from '@/lib/images';
import { useImagesStore } from '@/store/images';
import { useUIStore } from '@/store/ui';
import { MESSAGES } from '@/lib/messages';

interface ImageUploaderProps {
  asset: AssetRef | null;
  /** The photo id saved on the dish before this edit started (null for new dishes or seed photos). */
  savedImageId?: string | null;
  onChange: (asset: AssetRef | null) => void;
  /** Called after a new upload is persisted so the editor can clean it up on cancel. */
  onUploaded?: (imageId: string) => void;
  alt: string;
  onAltChange: (alt: string) => void;
}

export function ImageUploader({
  asset,
  savedImageId = null,
  onChange,
  onUploaded,
  alt,
  onAltChange,
}: ImageUploaderProps) {
  const images = useImagesStore((state) => state.images);
  const addImage = useImagesStore((state) => state.add);
  const removeImage = useImagesStore((state) => state.remove);
  const pushToast = useUIStore((state) => state.pushToast);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  // A saved upload that has been removed or replaced in the form still lives
  // in storage (so cancelling keeps the original), which makes the raw count
  // one too high. The upload that supersedes it may use that slot.
  const savedWillBeFreed =
    savedImageId !== null &&
    Boolean(images[savedImageId]) &&
    (asset?.kind !== 'upload' || asset.imageId !== savedImageId);
  const uploadCount = Object.keys(images).length - (savedWillBeFreed ? 1 : 0);
  const isReplacing = asset?.kind === 'upload' || savedWillBeFreed;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!isReplacing && uploadCount >= MAX_UPLOADS) {
      setError(MESSAGES.tooManyUploads);
      return;
    }
    setBusy(true);
    try {
      const processed = await processImageFile(file);
      const id = newId('img');
      const fallbackAlt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      const record = {
        id,
        fullDataUrl: processed.fullDataUrl,
        thumbDataUrl: processed.thumbDataUrl,
        width: processed.width,
        height: processed.height,
        bytes: processed.bytes,
        alt: (alt.trim() || fallbackAlt || 'Dish photo').slice(0, 120),
        createdAt: new Date().toISOString(),
      };
      const replaceId =
        asset?.kind === 'upload'
          ? asset.imageId
          : savedWillBeFreed && savedImageId
            ? savedImageId
            : undefined;
      if (!addImage(record, replaceId)) {
        setError(MESSAGES.quota);
        return;
      }
      // A photo uploaded earlier in this same edit is unsaved, so dropping it
      // now is safe. The saved photo stays until the editor saves or discards.
      if (replaceId && replaceId !== savedImageId) removeImage(replaceId);
      onChange({ kind: 'upload', imageId: id, alt: record.alt });
      onUploaded?.(id);
      if (!alt.trim()) onAltChange(record.alt);
      pushToast({ tone: 'success', message: `Photo optimised to ${formatBytes(processed.bytes)}.` });
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : 'That image could not be processed. Try another file.',
      );
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void handleFile(event.dataTransfer.files[0]);
  };

  const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    const file = event.clipboardData.files[0];
    if (file) {
      event.preventDefault();
      void handleFile(file);
    }
  };

  const remove = () => {
    // Only delete an unsaved upload immediately. A saved photo is removed
    // when the dish is saved, so cancelling the edit keeps the original.
    if (asset?.kind === 'upload' && asset.imageId !== savedImageId) {
      removeImage(asset.imageId);
    }
    onChange(null);
    setError(null);
  };

  return (
    <div className="space-y-4">
      <div
        onDrop={onDrop}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onPaste={onPaste}
        className={`overflow-hidden rounded-2xl border-2 border-dashed transition ${
          dragging ? 'border-olive bg-lime/20' : 'border-ink/15 bg-white/50'
        }`}
      >
        {asset ? (
          <div className="relative">
            <AssetImage asset={asset} className="aspect-[4/3] w-full" />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-forest-900/70 p-3">
              <span className="text-[10px] font-bold uppercase tracking-[.14em] text-cream/80">
                {asset.kind === 'upload' && images[asset.imageId]
                  ? formatBytes(images[asset.imageId].bytes)
                  : 'Sample photo'}
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="light"
                  onClick={() => inputRef.current?.click()}
                  loading={busy}
                >
                  Replace
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={remove}
                  icon={<Trash2 aria-hidden="true" className="size-3.5" />}
                >
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center"
            disabled={busy}
          >
            {busy ? (
              <Loader2 aria-hidden="true" className="size-6 animate-spin text-olive" />
            ) : (
              <span className="grid size-12 place-items-center rounded-full bg-lime/60 text-ink">
                <ImagePlus aria-hidden="true" className="size-5" />
              </span>
            )}
            <span className="font-semibold">
              {busy ? 'Optimising photo…' : 'Drop a photo, paste, or browse'}
            </span>
            <span className="max-w-xs text-xs leading-5 text-moss">
              JPG, PNG, or WebP up to 8 MB. Images are resized and compressed in your browser,
              then kept in this tab only.
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-olive">
              <Upload aria-hidden="true" className="size-3.5" />
              Choose file
            </span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />
      </div>

      {error ? (
        <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-xs font-semibold leading-5 text-danger">
          {error}
        </p>
      ) : null}

      <Field
        label="Photo alt text"
        htmlFor="dish-image-alt"
        hint="Describe the photo for screen readers. Required when a photo is set."
        error={asset && !alt.trim() ? 'Add a short description of the photo.' : undefined}
        required={Boolean(asset)}
      >
        <Input
          id="dish-image-alt"
          value={alt}
          maxLength={120}
          onChange={(event) => onAltChange(event.target.value)}
          placeholder="Charred ribeye with herb butter"
          aria-invalid={asset && !alt.trim() ? true : undefined}
        />
      </Field>

      <p className="text-xs text-moss">
        {Math.min(MAX_UPLOADS, Math.max(0, uploadCount))} of {MAX_UPLOADS} uploaded photos used
        in this demo.
      </p>
    </div>
  );
}
