import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { User } from '../users/entities/user.entity';
import { Track } from '../tracks/entities/track.entity';
import { Artist } from '../artists/entities/artist.entity'; 
import { Album } from '../albums/entities/album.entity'; 
import { Favorite } from '../favorites/entities/favorite.entity';
import { join } from 'node:path';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST!,
  port: parseInt(process.env.DATABASE_PORT!),
  username: process.env.DATABASE_USER!,
  password: process.env.DATABASE_PASSWORD!,
  database: process.env.DATABASE_NAME!,
  entities: [User, Track, Artist, Album, Favorite],
  // migrations: ['src/database/migrations/*.ts'],
  migrations: [join(__dirname, 'migrations', '*.ts')],
  synchronize: false,
  // logging: true,
});
