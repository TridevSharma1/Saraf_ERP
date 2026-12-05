import mongoose from 'mongoose';
import { getServerConfig } from './config';
import { ensureAdminAndOrg } from './seedAdmin';

const globalForMongoose = globalThis;
if (!globalForMongoose.__sarafMongoose) {
  globalForMongoose.__sarafMongoose = { conn: null, promise: null, seeded: false };
}

export async function connectDb() {
  const cache = globalForMongoose.__sarafMongoose;
  const { mongoUri } = getServerConfig();

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined in .env');
  }

  if (cache.conn && mongoose.connection.readyState === 1) {
    if (!cache.seeded) {
      await ensureAdminAndOrg();
      cache.seeded = true;
    }
    return cache.conn;
  }

  if (!cache.promise) {
    mongoose.set('strictQuery', true);
    cache.promise = mongoose.connect(mongoUri).then((m) => m);
  }

  cache.conn = await cache.promise;
  if (!cache.seeded) {
    await ensureAdminAndOrg();
    cache.seeded = true;
  }
  return cache.conn;
}
