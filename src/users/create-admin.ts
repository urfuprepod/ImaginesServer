import { randomUUID } from 'node:crypto';
import { hashPassword } from '../auth/password';
import database from '../database';
import { User } from './user.entity';

async function createAdmin() {
  const name = process.argv[2]?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!name || name.length > 100 || !password || password.length < 12 || password.length > 256) {
    throw new Error('Supply a name of up to 100 characters and set ADMIN_PASSWORD (12–256 characters).');
  }

  await database.initialize();
  try {
    const users = database.getRepository(User);
    await users.insert({ id: randomUUID(), name, passwordHash: await hashPassword(password), isAdmin: true });
    console.log('Administrator created.');
  } finally {
    await database.destroy();
  }
}

void createAdmin().catch(() => {
  console.error('Could not create administrator. Check the input, database schema, and name uniqueness.');
  process.exitCode = 1;
});
