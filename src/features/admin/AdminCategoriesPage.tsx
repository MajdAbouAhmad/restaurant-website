import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowDown,
  ArrowUp,
  FolderTree,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Category } from '@/data/schema';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Checkbox, Field, Input, Textarea } from '@/components/ui/Field';
import { newId } from '@/lib/id';
import { MESSAGES } from '@/lib/messages';
import { slugify, uniqueSlug } from '@/lib/slug';
import { categoryFormSchema, type CategoryForm } from '@/lib/validation';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useCatalogStore } from '@/store/catalog';
import { useCategories, useMenuItems } from '@/store/selectors';
import { useUIStore } from '@/store/ui';

export function AdminCategoriesPage() {
  usePageMeta('Categories', 'Organise the menu into sections.', { noindex: true });
  const categories = useCategories();
  const items = useMenuItems();
  const upsertCategory = useCatalogStore((state) => state.upsertCategory);
  const removeCategory = useCatalogStore((state) => state.removeCategory);
  const moveCategory = useCatalogStore((state) => state.moveCategory);
  const pushToast = useUIStore((state) => state.pushToast);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.categoryId, (map.get(item.categoryId) ?? 0) + 1);
    }
    return map;
  }, [items]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CategoryForm>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { name: '', description: '', active: true },
  });

  useEffect(() => {
    if (!open) return;
    reset(
      editing
        ? { name: editing.name, description: editing.description, active: editing.active }
        : { name: '', description: '', active: true },
    );
  }, [open, editing, reset]);

  const startAdd = () => {
    setEditing(null);
    setOpen(true);
  };

  const startEdit = (category: Category) => {
    setEditing(category);
    setOpen(true);
  };

  const onSubmit = (values: CategoryForm) => {
    const taken = categories
      .filter((category) => category.id !== editing?.id)
      .map((category) => category.slug);
    const category: Category = {
      id: editing?.id ?? newId('cat'),
      name: values.name.trim(),
      slug: uniqueSlug(slugify(values.name), taken),
      description: values.description?.trim() ?? '',
      sort: editing?.sort ?? 0,
      active: values.active,
    };
    if (!upsertCategory(category)) return;
    pushToast({ tone: 'success', message: `${category.name} saved.` });
    setOpen(false);
    setEditing(null);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const result = removeCategory(deleting.id);
    setDeleting(null);
    if (!result.ok) {
      pushToast({ tone: 'error', message: result.reason ?? 'Could not delete that category.' });
      return;
    }
    pushToast({ tone: 'success', message: MESSAGES.deleted(deleting.name) });
  };

  const activeValue = watch('active');
  const editingCount = editing ? counts.get(editing.id) ?? 0 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-moss">Menu</p>
          <h1 className="mt-2 font-display text-4xl tracking-tight">Categories</h1>
          <p className="mt-2 max-w-xl text-sm text-moss">
            Categories control the order of the public menu and its filter buttons. Inactive
            categories and their dishes disappear from the public menu.
          </p>
        </div>
        <Button onClick={startAdd} icon={<Plus aria-hidden="true" className="size-4" />}>
          New category
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree aria-hidden="true" className="size-6" />}
          title="No categories yet"
          message="Create a category before adding dishes — every dish needs a home."
          action={<Button onClick={startAdd}>Create a category</Button>}
        />
      ) : (
        <ul className="space-y-3">
          {categories.map((category, index) => {
            const count = counts.get(category.id) ?? 0;
            return (
              <li
                key={category.id}
                className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white/70 p-4 md:flex-row md:items-center md:p-5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lime/50 text-ink">
                    <FolderTree aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-2xl leading-tight tracking-tight">
                        {category.name}
                      </h2>
                      {!category.active ? (
                        <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[.1em] text-moss">
                          Inactive
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-moss">
                      /{category.slug} · {count} {count === 1 ? 'dish' : 'dishes'}
                    </p>
                    {category.description ? (
                      <p className="mt-1 line-clamp-1 text-sm text-moss">{category.description}</p>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-1 border-t border-ink/10 pt-3 md:border-0 md:pt-0">
                  <button
                    type="button"
                    onClick={() => moveCategory(category.id, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${category.name} up`}
                    className="grid size-9 place-items-center rounded-full text-moss transition hover:bg-ink/5 hover:text-ink disabled:opacity-30"
                  >
                    <ArrowUp aria-hidden="true" className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCategory(category.id, 1)}
                    disabled={index === categories.length - 1}
                    aria-label={`Move ${category.name} down`}
                    className="grid size-9 place-items-center rounded-full text-moss transition hover:bg-ink/5 hover:text-ink disabled:opacity-30"
                  >
                    <ArrowDown aria-hidden="true" className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(category)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-2 text-[10px] font-bold uppercase tracking-[.12em] transition hover:border-ink/40"
                  >
                    <Pencil aria-hidden="true" className="size-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(category)}
                    disabled={count > 0}
                    title={count > 0 ? `Move ${count} dishes first` : undefined}
                    aria-label={`Delete ${category.name}`}
                    className="grid size-9 place-items-center rounded-full text-moss transition hover:bg-danger/10 hover:text-danger disabled:pointer-events-none disabled:opacity-30"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </div>
                {count > 0 ? (
                  <p className="text-[10px] font-semibold uppercase tracking-[.1em] text-moss md:hidden">
                    Move {count} {count === 1 ? 'dish' : 'dishes'} before deleting.
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'New category'}
        description="Categories appear in this order on the public menu."
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <Field label="Name" htmlFor="category-name" error={errors.name?.message} required>
            <Input id="category-name" placeholder="Small plates" {...register('name')} />
          </Field>
          <Field
            label="Description (optional)"
            htmlFor="category-description"
            error={errors.description?.message}
            hint="A short line shown above the section."
          >
            <Textarea
              id="category-description"
              rows={3}
              placeholder="Made for the middle of the table."
              {...register('description')}
            />
          </Field>
          <Checkbox
            label="Active"
            description="Inactive categories and their dishes are hidden from the public menu."
            {...register('active')}
          />
          {editing && editingCount > 0 && !activeValue ? (
            <p className="rounded-xl bg-warning/10 px-4 py-3 text-xs font-semibold leading-5 text-warning">
              {editingCount} {editingCount === 1 ? 'dish is' : 'dishes are'} in this category. They
              will be hidden from the public menu while it is inactive.
            </p>
          ) : null}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {editing ? 'Save category' : 'Create category'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this category?"
        message={
          deleting
            ? `${deleting.name} has no dishes and will be removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete category"
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
