import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Author } from './authors/author.entity';
import { Configuration } from './configurations/configuration.entity';
import { StoredFile } from './files/stored-file.entity';
import { Issue } from './issues/issue.entity';
import { User } from './users/user.entity';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required. See .env.example.');
}

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: [StoredFile, Issue, Author, User, Configuration],
  synchronize: false,
});
