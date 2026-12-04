import Dexie from 'dexie';

export const db = new Dexie('devpulse-cache');
db.version(1).stores({
  cachedRepos: 'key, fetchedAt',
  cachedNews: 'key, fetchedAt',
  offlineStacks: 'id, userId, stackId, syncedAt',
});

export async function safeCacheWrite(table, record) {
  try {
    await db.table(table).put(record);
  } catch (error) {
    console.warn('Local cache write unavailable:', error);
  }
}

export async function safeCacheRead(table, key) {
  try {
    return await db.table(table).get(key);
  } catch {
    return null;
  }
}

export async function getOfflineStacks(userId) {
  try {
    return await db.offlineStacks.where('userId').equals(userId).toArray();
  } catch {
    return [];
  }
}

export async function removeOfflineStack(userId, stackId) {
  try {
    await db.offlineStacks.delete(`${userId}:${stackId}`);
  } catch (error) {
    console.warn('Offline stack cache unavailable:', error);
  }
}
