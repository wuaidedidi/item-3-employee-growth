import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from 'crypto';

const ITERATIONS = 120000;
const KEY_LENGTH = 64;
const DIGEST = 'sha512';

export function hashPassword(password: string, salt = randomBytes(16).toString('hex')) {
  const hash = pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString('hex');
  return `pbkdf2_sha512$${ITERATIONS}$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [algorithm, iterationsRaw, salt, hash] = stored.split('$');
  if (algorithm !== 'pbkdf2_sha512' || !iterationsRaw || !salt || !hash) {
    return false;
  }
  const iterations = Number(iterationsRaw);
  const next = pbkdf2Sync(password, salt, iterations, hash.length / 2, DIGEST);
  const current = Buffer.from(hash, 'hex');
  return current.length === next.length && timingSafeEqual(current, next);
}

export function secureSeedHash(password: string) {
  return hashPassword(password, 'seed-hr-growth-salt');
}

export function createSignature(input: string) {
  return createHmac('sha256', 'hr-growth-audit').update(input).digest('hex');
}

