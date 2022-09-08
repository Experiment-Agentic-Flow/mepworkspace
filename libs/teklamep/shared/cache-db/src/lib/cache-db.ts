/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import Dexie, { Table } from 'dexie';
import { CacheModel } from './cache-model';

export class CacheDB extends Dexie {
  cache: Table<CacheModel, string>;
  validSpan: number;

  constructor(dbName: string, dataValidSpan: number) {
    super(dbName);

    this.version(1).stores({
      cache: 'key, timestamp',
    });
    this.cache = this.table('cache');

    this.validSpan = dataValidSpan;
  }

  async addIntoCache(value: any) {
    await this.cache.add({ ...value, timestamp: new Date() }).catch((error) => error);
  }

  async getFromCache(keyValue: string): Promise<CacheModel | undefined> {
    const validThrough = new Date(Date.now() - this.validSpan * 60 * 60 * 1000);
    const item = await this.cache.get({ key: keyValue }).catch((_) => undefined);
    if (item && (item as any).timestamp < validThrough) {
      this.cache.delete(keyValue);
    }
    return item && (item as any).timestamp > validThrough ? item : undefined;
  }

  async clearCache() {
    await this.cache.clear().catch((error) => error);
  }
}
