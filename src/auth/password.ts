import { argon2, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(argon2);
const memory = 19 * 1024;
const passes = 2;
const parallelism = 1;
const saltLength = 16;
const tagLength = 32;
const prefix = `$argon2id$v=19$m=${memory},t=${passes},p=${parallelism}$`;

function derivePassword(password: string, salt: Buffer) {
  return derive('argon2id', {
    message: Buffer.from(password),
    nonce: salt,
    memory,
    passes,
    parallelism,
    tagLength,
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(saltLength);
  const hash = await derivePassword(password, salt);
  return `${prefix}${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

export async function verifyPassword(password: string, storedHash?: string) {
  const [encodedSalt = '', encodedHash = ''] = storedHash?.startsWith(prefix)
    ? storedHash.slice(prefix.length).split('$')
    : [];
  const salt = Buffer.from(encodedSalt, 'base64url');
  const expected = Buffer.from(encodedHash, 'base64url');
  const validFormat = salt.length === saltLength && expected.length === tagLength;
  const actual = await derivePassword(password, validFormat ? salt : Buffer.alloc(saltLength));
  return validFormat && timingSafeEqual(actual, expected);
}
