import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '@/lib/crypto';

describe('crypto', () => {
  it('hashes and verifies a password', async () => {
    const record = await hashPassword('Demo1234!', 1000);
    expect(record.algo).toBe('PBKDF2-SHA256');
    expect(record.saltB64).not.toContain('Demo1234!');
    expect(record.hashB64).not.toContain('Demo1234!');
    await expect(verifyPassword('Demo1234!', record)).resolves.toBe(true);
    await expect(verifyPassword('demo1234!', record)).resolves.toBe(false);
    await expect(verifyPassword('', record)).resolves.toBe(false);
  });

  it('uses a fresh salt each time', async () => {
    const first = await hashPassword('SamePassword1', 500);
    const second = await hashPassword('SamePassword1', 500);
    expect(first.saltB64).not.toBe(second.saltB64);
    expect(first.hashB64).not.toBe(second.hashB64);
  });

  it('rejects malformed records', async () => {
    await expect(
      verifyPassword('anything', {
        algo: 'PBKDF2-SHA256',
        iterations: 1000,
        saltB64: 'not base64!!',
        hashB64: 'also bad',
      }),
    ).resolves.toBe(false);
  });
});
