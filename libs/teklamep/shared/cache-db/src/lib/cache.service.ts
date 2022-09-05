/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { CacheDB } from './cache-db';
import { CacheModel } from './cache-model';

@Injectable({
  providedIn: 'root',
})
export class CacheService {
  private static db: CacheDB;

  constructor() {
    const cacheExpirationTimeInHours = 24;
    CacheService.db = new CacheDB('cacheDb', cacheExpirationTimeInHours);
  }

  async addItem(item: CacheModel) {
    await CacheService.db.addIntoCache(item);
  }

  async getItem(key: string): Promise<CacheModel | undefined> {
    return await CacheService.db.getFromCache(key);
  }

  async clearCache() {
    await CacheService.db.clearCache();
  }
}
