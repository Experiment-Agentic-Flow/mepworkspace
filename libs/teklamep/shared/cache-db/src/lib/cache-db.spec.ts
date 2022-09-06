/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { CacheDB } from './cache-db';

describe('CacheService', () => {
  let cacheDB: CacheDB;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    cacheDB = new CacheDB('someName', 1);
  });

  it('should be created', () => {
    expect(cacheDB).toBeTruthy();
    expect(cacheDB.cache).toBeTruthy();
  });

  it('should add item', async () => {
    const key = 'someKey';
    const responseBody = 'someResponseBody';
    const input = { key, responseBody };
    const spy = spyOn(cacheDB.cache, 'add').and.returnValue(Promise.resolve() as any);

    await cacheDB.addIntoCache(input);

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should add item throw error', async () => {
    const key = 'someKey';
    const responseBody = 'someResponseBody';
    const input = { key, responseBody };
    const spy = spyOn(cacheDB.cache, 'add').and.returnValue(Promise.reject() as any);

    expect(async () => await cacheDB.addIntoCache(input)).not.toThrowError();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should get valid item', async () => {
    const key = 'someKey';
    const item = { timestamp: new Date(Date.now()), key, responseBody: '' };
    const getSpy = spyOn(cacheDB.cache, 'get').and.returnValue(Promise.resolve(item) as any);

    const result = await cacheDB.getFromCache(key);

    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(result).toEqual(item);
  });

  it('should cal delete on expired item', async () => {
    const key = 'someKey';
    const item = { timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000) };
    const getSpy = spyOn(cacheDB.cache, 'get').and.returnValue(Promise.resolve(item) as any);
    const deleteSpy = spyOn(cacheDB.cache, 'delete');

    const result = await cacheDB.getFromCache(key);

    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(deleteSpy).toHaveBeenCalledTimes(1);
    expect(result).toEqual(undefined);
  });

  it('should get item throw error', async () => {
    const key = 'someKey';
    const getSpy = spyOn(cacheDB.cache, 'get').and.returnValue(Promise.reject() as any);

    expect(async () => await cacheDB.getFromCache(key)).not.toThrowError();
    expect(getSpy).toHaveBeenCalledTimes(1);
  });

  it('should clear cache', async () => {
    const spy = spyOn(cacheDB.cache, 'clear').and.returnValue(Promise.resolve() as any);

    await cacheDB.clearCache();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should clear cache throw error', async () => {
    const spy = spyOn(cacheDB.cache, 'clear').and.returnValue(Promise.reject() as any);

    expect(async () => await cacheDB.clearCache()).not.toThrowError();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
