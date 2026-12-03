
import 'reflect-metadata';
import 'dotenv/config';

import { readFileSync } from 'node:fs';
import { DataSource } from 'typeorm';

const AppDataSource = new DataSource({
  type: 'postgres',

  url: process.env.DATABASE_URL,

  entities: ['src/**/*.entity.ts'],

  migrations: ['src/database/migrations/*.ts'],

  synchronize: false,

  migrationsTableName: 'typeorm_migrations',

  ssl: process.env.DATABASE_SSL === 'true'
    ? {
        ca: readFileSync(
          new URL('../certs/supabase-ca.crt', import.meta.url),
          'utf8',
        ),
        rejectUnauthorized: true,
      }
    : false,
});

export default AppDataSource;
