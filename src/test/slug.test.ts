import { describe, expect, it } from 'vitest';
import { isValidSlug, slugify, uniqueSlug } from '@/lib/slug';

describe('slug', () => {
  it('slugifies names with accents and punctuation', () => {
    expect(slugify('Crème Brûlée')).toBe('creme-brulee');
    expect(slugify("Sam's Sunday Gravy")).toBe('sams-sunday-gravy');
    expect(slugify('  Fire & Smoke  ')).toBe('fire-smoke');
  });

  it('creates unique suffixes', () => {
    expect(uniqueSlug('Ribeye', ['ribeye'])).toBe('ribeye-2');
    expect(uniqueSlug('Ribeye', ['ribeye', 'ribeye-2'])).toBe('ribeye-3');
    expect(uniqueSlug('', [])).toBe('item');
  });

  it('validates slug shape', () => {
    expect(isValidSlug('charred-ribeye')).toBe(true);
    expect(isValidSlug('a')).toBe(false);
    expect(isValidSlug('Not A Slug')).toBe(false);
    expect(isValidSlug('double--hyphen')).toBe(false);
  });
});
