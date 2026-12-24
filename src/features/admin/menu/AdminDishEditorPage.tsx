import { useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate, useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import {
  ALLERGENS,
  DIET_TAGS,
  type Allergen,
  type AssetRef,
  type DietTag,
  type MenuItem,
} from '@/data/schema';
import { AssetImage } from '@/components/ui/AssetImage';
import { allergenLabel, dietLabel, DietBadges } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/Field';
import { LinkButton } from '@/components/ui/LinkButton';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatMoney, parsePriceToCents } from '@/lib/money';
import { collectReferencedImageIds } from '@/lib/images';
import { MESSAGES } from '@/lib/messages';
import { slugify, uniqueSlug } from '@/lib/slug';
import { dishFormSchema, type DishForm } from '@/lib/validation';
import { newId } from '@/lib/id';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useCatalogStore } from '@/store/catalog';
import { useImagesStore } from '@/store/images';
import { useCategories, useMenuItems } from '@/store/selectors';
import { useUIStore } from '@/store/ui';
import { ImageUploader } from './ImageUploader';

/** Remove uploaded photos that are no longer referenced anywhere in the catalog. */
function removeUnreferencedUploads(ids: Iterable<string>): void {
  const catalog = useCatalogStore.getState();
  const referenced = collectReferencedImageIds(catalog);
  const images = useImagesStore.getState();
  for (const id of ids) {
    if (!referenced.has(id) && images.images[id]) images.remove(id);
  }
}

const blankValues = (categoryId: string): DishForm => ({
  name: '',
  slug: '',
  categoryId,
  price: '',
  description: '',
  calories: '',
  diet: [],
  allergens: [],
  available: true,
  featured: false,
  ageRestricted: false,
  imageAlt: '',
});

export function AdminDishEditorPage() {
  const { itemId } = useParams<{ itemId: string }>();
  const isNew = !itemId || itemId === 'new';
  const items = useMenuItems();
  const categories = useCategories();
  const existing = isNew ? null : items.find((item) => item.id === itemId) ?? null;
  const upsertItem = useCatalogStore((state) => state.upsertItem);
  const removeItem = useCatalogStore((state) => state.removeItem);
  const restoreItem = useCatalogStore((state) => state.restoreItem);
  const pushToast = useUIStore((state) => state.pushToast);
  const navigate = useNavigate();

  usePageMeta(
    isNew ? 'Add a dish' : `Edit ${existing?.name ?? 'dish'}`,
    'Create and edit a menu dish.',
    { noindex: true },
  );

  const activeCategories = categories.filter((category) => category.active);
  const firstCategory = activeCategories[0]?.id ?? categories[0]?.id ?? '';

  const [asset, setAsset] = useState<AssetRef | null>(existing?.image ?? null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const allowLeave = useRef(false);
  // The upload saved on the dish when the editor opened, plus every upload
  // added during this edit. Together they let us clean up only what this
  // editing session orphaned — on save, discard, or unmount.
  const savedImageIdRef = useRef<string | null>(
    existing?.image?.kind === 'upload' ? existing.image.imageId : null,
  );
  const sessionUploadsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const sessionUploads = sessionUploadsRef.current;
    return () => {
      removeUnreferencedUploads(sessionUploads);
      sessionUploads.clear();
    };
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<DishForm>({
    resolver: zodResolver(dishFormSchema),
    mode: 'onTouched',
    defaultValues: existing
      ? {
          name: existing.name,
          slug: existing.slug,
          categoryId: existing.categoryId,
          price: (existing.priceCents / 100).toFixed(2),
          description: existing.description,
          calories: existing.calories ? String(existing.calories) : '',
          diet: existing.diet,
          allergens: existing.allergens,
          available: existing.available,
          featured: existing.featured,
          ageRestricted: existing.ageRestricted,
          imageAlt: existing.image?.alt ?? '',
        }
      : blankValues(firstCategory),
  });

  const name = watch('name');
  const imageAlt = watch('imageAlt') ?? '';
  const selectedCategory = watch('categoryId');
  const diet = watch('diet');
  const allergens = watch('allergens');
  const price = watch('price');
  const description = watch('description');

  useEffect(() => {
    if (slugTouched) return;
    setValue('slug', slugify(name), { shouldDirty: false });
  }, [name, slugTouched, setValue]);

  const dirty =
    isDirty ||
    imageAlt.trim() !== (existing?.image?.alt ?? '') ||
    JSON.stringify(asset) !== JSON.stringify(existing?.image ?? null);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !allowLeave.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (!dirty || allowLeave.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  useEffect(() => {
    if (blocker.state === 'blocked') setDiscardOpen(true);
  }, [blocker.state]);

  if (!isNew && !existing) {
    return (
      <EmptyState
        title="Dish not found"
        message="That dish may have been deleted in this tab. It could also be a stale link."
        action={<LinkButton to="/admin/menu">Back to the menu</LinkButton>}
      />
    );
  }

  const preview: MenuItem = {
    id: existing?.id ?? 'preview',
    slug: 'preview',
    name: name || 'Dish name',
    description: description || 'A short, appetising description will appear here.',
    priceCents: parsePriceToCents(price) ?? 0,
    categoryId: selectedCategory,
    image: asset,
    diet: diet ?? [],
    allergens: allergens ?? [],
    calories: undefined,
    ageRestricted: false,
    available: true,
    featured: false,
    sort: 0,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const save = (values: DishForm, addAnother = false) => {
    if (asset && !(values.imageAlt ?? '').trim()) {
      setImageError('Add a short description of the photo.');
      return;
    }
    setImageError(null);
    const priceCents = parsePriceToCents(values.price);
    if (!priceCents) return;
    const taken = items
      .filter((item) => item.id !== existing?.id)
      .map((item) => item.slug);
    const slug = uniqueSlug(values.slug?.trim() || values.name, taken);
    const now = new Date().toISOString();
    const next: MenuItem = {
      id: existing?.id ?? newId('item'),
      slug,
      name: values.name.trim(),
      description: values.description.trim(),
      priceCents,
      categoryId: values.categoryId,
      image: asset
        ? { ...asset, alt: (values.imageAlt ?? '').trim() || asset.alt || values.name }
        : null,
      diet: values.diet as DietTag[],
      allergens: values.allergens as Allergen[],
      calories: values.calories ? Number(values.calories) : undefined,
      ageRestricted: values.ageRestricted,
      available: values.available,
      featured: values.featured,
      sort: existing?.sort ?? 0,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    if (!upsertItem(next)) return;

    // The save is committed: drop the replaced/deleted saved photo and any
    // uploads made in this edit that the saved dish does not reference.
    const nextUploadId = next.image?.kind === 'upload' ? next.image.imageId : null;
    const previousUploadId = savedImageIdRef.current;
    if (previousUploadId && previousUploadId !== nextUploadId) {
      removeUnreferencedUploads([previousUploadId]);
      savedImageIdRef.current = null;
    }
    removeUnreferencedUploads(sessionUploadsRef.current);
    sessionUploadsRef.current.clear();

    allowLeave.current = true;
    if (addAnother) {
      pushToast({ tone: 'success', message: `${next.name} saved. Add another when ready.` });
      reset(blankValues(firstCategory));
      setAsset(null);
      setSlugTouched(false);
      allowLeave.current = false;
      return;
    }
    pushToast({ tone: 'success', message: `${next.name} saved.` });
    navigate('/admin/menu');
  };

  const onSubmit = (values: DishForm) => save(values, false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <LinkButton to="/admin/menu" variant="ghost" size="sm">
            <ArrowLeft aria-hidden="true" className="size-4" />
            All dishes
          </LinkButton>
          <h1 className="mt-3 font-display text-4xl tracking-tight">
            {isNew ? 'Add a dish' : `Edit ${existing?.name}`}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-moss">
            {isNew
              ? 'Fill in the details. The public menu updates the moment you save.'
              : 'Changes are saved to this tab immediately. Cancel or leave and you’ll be asked first.'}
          </p>
        </div>
        {!isNew ? (
          <Button
            variant="outline"
            onClick={() => setConfirmDelete(true)}
            icon={<Trash2 aria-hidden="true" className="size-4" />}
          >
            Delete dish
          </Button>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]"
      >
        <div className="space-y-6">
          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <h2 className="font-display text-2xl tracking-tight">Basics</h2>
            <Field label="Name" htmlFor="dish-name" error={errors.name?.message} required>
              <Input
                id="dish-name"
                placeholder="Charred ribeye"
                aria-invalid={errors.name ? true : undefined}
                {...register('name')}
              />
            </Field>
            <Field
              label="Slug"
              htmlFor="dish-slug"
              hint="Used in links. Lowercase letters, numbers, and hyphens."
              error={errors.slug?.message}
            >
              <Input
                id="dish-slug"
                placeholder="charred-ribeye"
                aria-invalid={errors.slug ? true : undefined}
                {...register('slug', {
                  onChange: () => setSlugTouched(true),
                })}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Category"
                htmlFor="dish-category"
                error={errors.categoryId?.message}
                required
              >
                <Select
                  id="dish-category"
                  aria-invalid={errors.categoryId ? true : undefined}
                  {...register('categoryId')}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                      {!category.active ? ' (inactive)' : ''}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Price (USD)" htmlFor="dish-price" error={errors.price?.message} required>
                <Input
                  id="dish-price"
                  inputMode="decimal"
                  placeholder="38.00"
                  aria-invalid={errors.price ? true : undefined}
                  {...register('price')}
                />
              </Field>
            </div>
            <Field
              label="Description"
              htmlFor="dish-description"
              error={errors.description?.message}
              hint="10–240 characters. This appears on the menu card."
              required
            >
              <Textarea
                id="dish-description"
                rows={4}
                placeholder="Dry-aged ribeye, charred over oak, finished with bone-marrow butter."
                aria-invalid={errors.description ? true : undefined}
                {...register('description')}
              />
            </Field>
            <Field
              label="Calories (optional)"
              htmlFor="dish-calories"
              error={errors.calories?.message}
            >
              <Input
                id="dish-calories"
                inputMode="numeric"
                placeholder="640"
                aria-invalid={errors.calories ? true : undefined}
                {...register('calories')}
              />
            </Field>
          </section>

          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <h2 className="font-display text-2xl tracking-tight">Diet & allergens</h2>
            <fieldset>
              <legend className="text-[10px] font-bold uppercase tracking-[.18em] text-ink">
                Diet tags
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {DIET_TAGS.map((tag) => (
                  <label
                    key={tag}
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-3 py-1.5 text-xs font-semibold"
                  >
                    <input
                      type="checkbox"
                      value={tag}
                      className="size-3.5 accent-olive"
                      {...register('diet')}
                    />
                    {dietLabel(tag)}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-[10px] font-bold uppercase tracking-[.18em] text-ink">
                Allergens
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {ALLERGENS.map((tag) => (
                  <label
                    key={tag}
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-3 py-1.5 text-xs font-semibold"
                  >
                    <input
                      type="checkbox"
                      value={tag}
                      className="size-3.5 accent-olive"
                      {...register('allergens')}
                    />
                    {allergenLabel(tag)}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-3">
              <Checkbox
                label="Available"
                description="Visible and orderable."
                {...register('available')}
              />
              <Checkbox
                label="Featured"
                description="Eligible for Bite of the Day."
                {...register('featured')}
              />
              <Checkbox
                label="21+"
                description="Age-restricted item."
                {...register('ageRestricted')}
              />
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <h2 className="font-display text-2xl tracking-tight">Photo</h2>
            <ImageUploader
              asset={asset}
              savedImageId={savedImageIdRef.current}
              onChange={(next) => {
                setAsset(next);
                if (!next) setImageError(null);
              }}
              onUploaded={(imageId) => sessionUploadsRef.current.add(imageId)}
              alt={imageAlt}
              onAltChange={(value) => setValue('imageAlt', value, { shouldDirty: true })}
            />
            {imageError ? (
              <p role="alert" className="text-xs font-semibold text-danger">
                {imageError}
              </p>
            ) : null}
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">
              Public preview
            </p>
            <div className="mt-4 overflow-hidden rounded-[1.25rem] bg-forest-800">
              <AssetImage asset={asset} className="aspect-[4/5] w-full" />
            </div>
            <h3 className="mt-4 font-display text-2xl leading-tight tracking-tight">
              {preview.name}
            </h3>
            <p className="mt-1 text-sm font-semibold text-olive">
              {preview.priceCents > 0 ? formatMoney(preview.priceCents) : 'Set a price'}
            </p>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-moss">{preview.description}</p>
            <DietBadges diet={preview.diet} className="mt-3" />
          </div>

          <div className="space-y-3 rounded-2xl border border-ink/10 bg-white/70 p-5">
            <Button type="submit" className="w-full" loading={isSubmitting} disabled={!dirty}>
              <Save aria-hidden="true" className="size-4" />
              {isNew ? 'Create dish' : 'Save changes'}
            </Button>
            {isNew ? (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={!dirty || isSubmitting}
                onClick={handleSubmit((values) => save(values, true))}
              >
                Save & add another
              </Button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => {
                if (!dirty) {
                  navigate('/admin/menu');
                  return;
                }
                setDiscardOpen(true);
              }}
            >
              Cancel
            </Button>
            <p className="text-center text-[10px] leading-5 text-moss">
              Photos and text stay in this browser tab.
            </p>
          </div>
        </aside>
      </form>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this dish?"
        message={
          existing
            ? `${existing.name} will be removed from the public menu. You can undo from the menu manager for a few seconds.`
            : ''
        }
        confirmLabel="Delete dish"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (!existing) return;
          const removed = removeItem(existing.id);
          setConfirmDelete(false);
          if (!removed) return;
          allowLeave.current = true;
          pushToast({
            tone: 'info',
            message: MESSAGES.deleted(removed.name),
            actionLabel: 'Undo',
            action: () => {
              if (restoreItem(removed)) {
                pushToast({ tone: 'success', message: MESSAGES.restored(removed.name) });
              }
            },
          });
          navigate('/admin/menu');
        }}
      />

      <Dialog
        open={discardOpen}
        onClose={() => {
          setDiscardOpen(false);
          if (blocker.state === 'blocked') blocker.reset();
        }}
        title="Discard unsaved changes?"
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setDiscardOpen(false);
                if (blocker.state === 'blocked') blocker.reset();
              }}
            >
              Keep editing
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setDiscardOpen(false);
                allowLeave.current = true;
                if (blocker.state === 'blocked') blocker.proceed();
                else navigate('/admin/menu');
              }}
            >
              Discard changes
            </Button>
          </>
        }
      >
        <p className="text-sm leading-7 text-moss">
          {existing ? existing.name : 'This new dish'} has changes that haven’t been saved. If you
          leave now, they’ll be lost.
        </p>
      </Dialog>
    </div>
  );
}
