export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('JWT_SECRET must be set and contain at least 32 bytes.');
  }
  return secret;
}

export const jwtIssuer = 'imagines-mundi';
export const jwtLifetimeSeconds = 3 * 24 * 60 * 60;
export const jwtAuthorizationScheme = 'Trufanov';
