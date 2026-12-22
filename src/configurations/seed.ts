import database from '../database';
import { seedConfigurations } from './seed-configurations';

async function seed() {
  await database.initialize();
  try {
    await seedConfigurations(database.manager, 'missing');
  } finally {
    await database.destroy();
  }
}

void seed();
