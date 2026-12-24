import type { PasswordRecord } from '@/data/schema';

export const PASSWORD_ITERATIONS = 150_000;

export class CryptoUnavailableError extends Error {
  constructor() {
    super('Web Crypto is unavailable. Use a modern browser over HTTPS or localhost.');
    this.name = 'CryptoUnavailableError';
  }
}

function getSubtle(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new CryptoUnavailableError();
  return subtle;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function randomSalt(): Uint8Array<ArrayBuffer> {
  const salt = new Uint8Array(new ArrayBuffer(16));
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(salt);
  } else {
    for (let index = 0; index < salt.length; index += 1) {
      salt[index] = Math.floor(Math.random() * 256);
    }
  }
  return salt;
}

async function derive(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<Uint8Array> {
  const subtle = getSubtle();
  const key = await subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    256,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(
  password: string,
  iterations = PASSWORD_ITERATIONS,
): Promise<PasswordRecord> {
  const salt = randomSalt();
  const hash = await derive(password, salt, iterations);
  return {
    algo: 'PBKDF2-SHA256',
    iterations,
    saltB64: bytesToBase64(salt),
    hashB64: bytesToBase64(hash),
  };
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= a[index] ^ b[index];
  }
  return diff === 0;
}

export async function verifyPassword(
  password: string,
  record: PasswordRecord,
): Promise<boolean> {
  if (record.algo !== 'PBKDF2-SHA256') return false;
  try {
    const salt = base64ToBytes(record.saltB64);
    const expected = base64ToBytes(record.hashB64);
    const actual = await derive(password, salt, record.iterations);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
