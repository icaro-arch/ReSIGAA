/** Wrapper mínimo de IndexedDB (fila de capturas, kv, dedupe). Origem = extensão. */

const DB_NAME = 'sigaa-recon';
const DB_VERSION = 1;
export type StoreName = 'queue' | 'kv' | 'seen';

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('queue')) db.createObjectStore('queue', { autoIncrement: true });
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('seen')) db.createObjectStore('seen');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function promisify<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function store(name: StoreName, mode: IDBTransactionMode) {
  const db = await open();
  return db.transaction(name, mode).objectStore(name);
}

export async function idbGet<T>(name: StoreName, key: IDBValidKey): Promise<T | undefined> {
  return promisify((await store(name, 'readonly')).get(key));
}

export async function idbPut(name: StoreName, value: unknown, key?: IDBValidKey): Promise<IDBValidKey> {
  return promisify((await store(name, 'readwrite')).put(value, key));
}

export async function idbDelete(name: StoreName, key: IDBValidKey): Promise<void> {
  await promisify((await store(name, 'readwrite')).delete(key));
}

export async function idbCount(name: StoreName): Promise<number> {
  return promisify((await store(name, 'readonly')).count());
}

export async function idbEntries<T>(name: StoreName): Promise<Array<[IDBValidKey, T]>> {
  const s = await store(name, 'readonly');
  const [keys, values] = await Promise.all([promisify(s.getAllKeys()), promisify(s.getAll())]);
  return keys.map((k, i) => [k, values[i] as T]);
}

export async function idbClear(name: StoreName): Promise<void> {
  await promisify((await store(name, 'readwrite')).clear());
}
