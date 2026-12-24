import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  AlertTriangle,
  Database,
  Download,
  ImageOff,
  RotateCcw,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  accountStateSchema,
  catalogStateSchema,
  imagesStateSchema,
  SCHEMA_VERSION,
  SEED_VERSION,
  SESSION_BUDGET_BYTES,
  type AccountState,
  type CatalogState,
  type ImagesState,
} from '@/data/schema';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Field, Input } from '@/components/ui/Field';
import { collectReferencedImageIds, formatBytes } from '@/lib/images';
import { MESSAGES } from '@/lib/messages';
import { ALL_STORAGE_KEYS, STORAGE_KEYS } from '@/lib/storage/keys';
import { readRaw, removeRaw, writeRaw } from '@/lib/storage/adapter';
import {
  persistSlice,
  resetEverything,
  storageUsage,
} from '@/lib/storage/session';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAccountStore } from '@/store/account';
import { useCartStore } from '@/store/cart';
import { useCatalogStore } from '@/store/catalog';
import { useImagesStore } from '@/store/images';
import { useUIStore } from '@/store/ui';

type ResetKind = 'catalog' | 'orders' | 'photos' | 'everything';

interface ImportPreview {
  catalog: CatalogState;
  account: AccountState;
  images: ImagesState;
  fileName: string;
}

function keyBytes(key: string): number {
  const raw = readRaw(key);
  return raw ? new TextEncoder().encode(raw).length : 0;
}

export function AdminSettingsPage() {
  usePageMeta('Data & settings', 'Back up, import, and reset the demo data.', {
    noindex: true,
  });
  const navigate = useNavigate();
  const catalog = useCatalogStore();
  const account = useAccountStore();
  const images = useImagesStore();
  const cart = useCartStore();
  const pushToast = useUIStore((state) => state.pushToast);
  const fileRef = useRef<HTMLInputElement>(null);

  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [resetKind, setResetKind] = useState<ResetKind | null>(null);
  const [resetText, setResetText] = useState('');

  const used = storageUsage();
  const percent = Math.min(100, Math.round((used / SESSION_BUDGET_BYTES) * 100));
  const uploadCount = Object.keys(images.images).length;

  // Recomputed on every render so the numbers stay in step with the stores.
  const breakdown = ALL_STORAGE_KEYS.map((key) => ({
    key,
    label: key.replace('omb:v1:', ''),
    bytes: keyBytes(key),
  }));

  const exportData = () => {
    const payload = {
      app: 'one-more-bite',
      schemaVersion: SCHEMA_VERSION,
      seedVersion: SEED_VERSION,
      exportedAt: new Date().toISOString(),
      catalog: {
        site: catalog.site,
        locations: catalog.locations,
        categories: catalog.categories,
        items: catalog.items,
        biteOverrides: catalog.biteOverrides,
      },
      account: {
        users: account.users,
        currentUserId: account.currentUserId,
        orders: account.orders,
        newsletter: account.newsletter,
      },
      images: images.images,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    anchor.href = url;
    anchor.download = `one-more-bite-backup-${stamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    pushToast({ tone: 'success', message: 'Backup downloaded. Keep it somewhere safe.' });
  };

  const readImport = async (file: File | undefined) => {
    if (!file) return;
    setImportError(null);
    if (file.size > 4 * 1024 * 1024) {
      setImportError(
        'That backup is larger than 4 MB. Photos make backups big — remove a few uploads, export again, then import.',
      );
      return;
    }
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        (parsed as { app?: string }).app !== 'one-more-bite'
      ) {
        setImportError(MESSAGES.importInvalid);
        return;
      }
      const record = parsed as Record<string, unknown>;
      if (
        record.schemaVersion !== SCHEMA_VERSION ||
        record.seedVersion !== SEED_VERSION
      ) {
        setImportError('This backup was made with a different demo version.');
        return;
      }
      const catalogResult = catalogStateSchema.safeParse(record.catalog);
      const accountResult = accountStateSchema.safeParse(record.account);
      const imagesResult = imagesStateSchema.safeParse(record.images);
      if (!catalogResult.success || !accountResult.success || !imagesResult.success) {
        setImportError(MESSAGES.importInvalid);
        return;
      }
      setImportPreview({
        catalog: catalogResult.data,
        account: accountResult.data,
        images: imagesResult.data,
        fileName: file.name,
      });
    } catch {
      setImportError(MESSAGES.importInvalid);
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const applyImport = () => {
    if (!importPreview) return;
    const keys = [STORAGE_KEYS.catalog, STORAGE_KEYS.account, STORAGE_KEYS.images] as const;
    // Snapshot first so a quota failure part-way through can be rolled back:
    // an import must replace all three slices or none of them.
    const snapshot = keys.map((key) => ({ key, raw: readRaw(key) }));
    const writes = [
      persistSlice(STORAGE_KEYS.catalog, importPreview.catalog),
      persistSlice(STORAGE_KEYS.account, importPreview.account),
      persistSlice(STORAGE_KEYS.images, importPreview.images),
    ];
    if (writes.some((write) => !write.ok)) {
      for (const entry of snapshot) {
        try {
          if (entry.raw === null) removeRaw(entry.key);
          else writeRaw(entry.key, entry.raw);
        } catch {
          // Best effort; the slice that failed was never replaced.
        }
      }
      pushToast({ tone: 'error', message: MESSAGES.quota });
      return;
    }
    catalog.replaceCatalog(importPreview.catalog);
    account.replaceAccount(importPreview.account);
    images.replace(importPreview.images);
    cart.clear();
    setImportPreview(null);
    pushToast({ tone: 'success', message: 'Backup imported. Everything was replaced.' });
    navigate('/admin');
  };

  const removeUnusedImages = () => {
    const usedIds = collectReferencedImageIds(catalog);
    const orphans = Object.keys(images.images).filter((id) => !usedIds.has(id));
    orphans.forEach((id) => images.remove(id));
    pushToast({
      tone: 'success',
      message:
        orphans.length === 0
          ? 'No unused photos to remove.'
          : `${orphans.length} unused photo${orphans.length === 1 ? '' : 's'} removed.`,
    });
  };

  const clearPhotoReferences = () => {
    const next: CatalogState = {
      ...catalog,
      items: catalog.items.map((item) =>
        item.image?.kind === 'upload' ? { ...item, image: null } : item,
      ),
      locations: catalog.locations.map((location) =>
        location.image.kind === 'upload'
          ? {
              ...location,
              image: { kind: 'seed', key: 'space/interior', alt: `${location.name} dining room` },
            }
          : location,
      ),
      site: {
        ...catalog.site,
        story: {
          ...catalog.site.story,
          images: catalog.site.story.images.filter((asset) => asset.kind !== 'upload'),
        },
        gallery: catalog.site.gallery.filter((asset) => asset.kind !== 'upload'),
        awards: catalog.site.awards.filter((award) => award.image.kind !== 'upload'),
      },
    };
    if (!catalog.save(next)) return;
    images.reset();
    pushToast({ tone: 'success', message: MESSAGES.photosCleared });
  };

  const runReset = () => {
    if (resetKind === 'catalog') {
      catalog.resetCatalog();
      images.reset();
      cart.clear();
      pushToast({ tone: 'success', message: MESSAGES.resetContent });
    } else if (resetKind === 'orders') {
      account.clearOrders();
      pushToast({ tone: 'success', message: MESSAGES.ordersCleared });
    } else if (resetKind === 'photos') {
      clearPhotoReferences();
    } else if (resetKind === 'everything') {
      if (resetText.trim().toUpperCase() !== 'RESET') {
        pushToast({ tone: 'error', message: 'Type RESET exactly to confirm.' });
        return;
      }
      resetEverything();
      setResetKind(null);
      window.location.assign('/');
      return;
    }
    setResetKind(null);
    setResetText('');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-moss">Settings</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Data & settings</h1>
        <p className="mt-2 max-w-2xl text-sm text-moss">
          Everything lives in this browser tab. Export a backup before big changes, or reset to
          the sample restaurant at any time.
        </p>
      </div>

      <section className="rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database aria-hidden="true" className="size-4 text-olive" />
            <h2 className="font-display text-2xl tracking-tight">Storage</h2>
          </div>
          <p className="text-xs text-moss">
            {formatBytes(used)} of {formatBytes(SESSION_BUDGET_BYTES)} · {uploadCount} uploads
          </p>
        </div>
        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-ink/10"
          role="progressbar"
          aria-label="Demo storage used"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={percent > 85 ? 'h-full bg-danger' : 'h-full bg-olive'}
            style={{ width: `${percent}%` }}
          />
        </div>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {breakdown.map((entry) => (
            <div key={entry.key} className="flex justify-between gap-3 rounded-lg bg-ink/5 px-3 py-2">
              <dt className="capitalize text-moss">{entry.label}</dt>
              <dd className="font-semibold">{formatBytes(entry.bytes)}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={removeUnusedImages}
            icon={<ImageOff aria-hidden="true" className="size-3.5" />}
          >
            Remove unused photos
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              cart.clear();
              pushToast({ tone: 'success', message: 'Cart cleared.' });
            }}
            icon={<ShoppingBag aria-hidden="true" className="size-3.5" />}
          >
            Clear cart
          </Button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
          <div className="flex items-center gap-2">
            <Download aria-hidden="true" className="size-4 text-olive" />
            <h2 className="font-display text-2xl tracking-tight">Export backup</h2>
          </div>
          <p className="mt-2 text-sm leading-6 text-moss">
            Downloads a JSON file with the menu, site content, accounts, orders, and uploaded
            photos. Photos make the file larger.
          </p>
          <Button className="mt-4" onClick={exportData} icon={<Download aria-hidden="true" className="size-4" />}>
            Download backup
          </Button>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
          <div className="flex items-center gap-2">
            <Upload aria-hidden="true" className="size-4 text-olive" />
            <h2 className="font-display text-2xl tracking-tight">Import backup</h2>
          </div>
          <p className="mt-2 text-sm leading-6 text-moss">
            Replaces all data in this tab after validation. Invalid files change nothing.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => void readImport(event.target.files?.[0])}
          />
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => fileRef.current?.click()}
            icon={<Upload aria-hidden="true" className="size-4" />}
          >
            Choose backup file
          </Button>
          {importError ? (
            <p role="alert" className="mt-3 rounded-xl bg-danger/10 px-4 py-3 text-xs font-semibold leading-5 text-danger">
              {importError}
            </p>
          ) : null}
        </section>
      </div>

      <section className="rounded-2xl border border-warning/30 bg-warning/5 p-5 md:p-6">
        <div className="flex items-center gap-2">
          <AlertTriangle aria-hidden="true" className="size-4 text-warning" />
          <h2 className="font-display text-2xl tracking-tight">Reset</h2>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-moss">
          Resets are immediate and only affect this tab. Export a backup first if you want to keep
          your work.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Button
            variant="outline"
            className="justify-start"
            onClick={() => setResetKind('catalog')}
            icon={<RotateCcw aria-hidden="true" className="size-4" />}
          >
            Restore sample menu & content
          </Button>
          <Button
            variant="outline"
            className="justify-start"
            onClick={() => setResetKind('orders')}
            icon={<Trash2 aria-hidden="true" className="size-4" />}
          >
            Clear orders
          </Button>
          <Button
            variant="outline"
            className="justify-start"
            onClick={() => setResetKind('photos')}
            icon={<ImageOff aria-hidden="true" className="size-4" />}
          >
            Clear uploaded photos
          </Button>
          <Button
            variant="danger"
            className="justify-start"
            onClick={() => {
              setResetText('');
              setResetKind('everything');
            }}
            icon={<AlertTriangle aria-hidden="true" className="size-4" />}
          >
            Reset everything
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={importPreview !== null}
        title="Replace all data with this backup?"
        message={
          importPreview
            ? `${importPreview.fileName}: ${importPreview.catalog.items.length} dishes, ${importPreview.catalog.categories.length} categories, ${importPreview.account.orders.length} orders, ${Object.keys(importPreview.images).length} uploads. Current data will be replaced.`
            : ''
        }
        confirmLabel="Import and replace"
        onCancel={() => setImportPreview(null)}
        onConfirm={applyImport}
      />

      <ConfirmDialog
        open={resetKind !== null}
        title={
          resetKind === 'everything'
            ? 'Reset everything?'
            : resetKind === 'catalog'
              ? 'Restore sample content?'
              : resetKind === 'orders'
                ? 'Clear all orders?'
                : 'Remove uploaded photos?'
        }
        message={
          resetKind === 'everything'
            ? 'Every dish, account, order, and photo in this tab will be deleted and replaced with the original demo. You will be signed out.'
            : resetKind === 'catalog'
              ? 'The menu, site copy, locations, and settings return to the sample data. Accounts and orders are kept. Uploaded photos are removed.'
              : resetKind === 'orders'
                ? 'Every order in this tab, including sample orders, will be deleted. Accounts and the menu are kept.'
                : 'Uploaded photos are deleted and any dish or content using them falls back to a placeholder. Seed photos are kept.'
        }
        confirmLabel={resetKind === 'everything' ? 'Reset everything' : 'Confirm reset'}
        onCancel={() => {
          setResetKind(null);
          setResetText('');
        }}
        onConfirm={runReset}
      >
        {resetKind === 'everything' ? (
          <div className="mt-4 space-y-3">
            <Field label="Type RESET to confirm" htmlFor="reset-confirm">
              <Input
                id="reset-confirm"
                value={resetText}
                onChange={(event) => setResetText(event.target.value)}
                autoComplete="off"
                placeholder="RESET"
              />
            </Field>
            <Button
              variant="ghost"
              size="sm"
              onClick={exportData}
              icon={<Download aria-hidden="true" className="size-3.5" />}
            >
              Download a backup first
            </Button>
          </div>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}
