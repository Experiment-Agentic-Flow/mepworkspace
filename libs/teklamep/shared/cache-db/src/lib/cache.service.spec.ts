/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { CacheService } from './cache.service';

describe('CacheService', () => {
  let service: CacheService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CacheService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
    expect((CacheService as any).db).toBeTruthy();
  });

  it('should add item', async () => {
    const key = 'someKey';
    const responseBody = 'someResponseBody';
    const input = { key, responseBody };
    const spy = spyOn((CacheService as any).db, 'addIntoCache');

    await service.addItem(input);

    expect(spy).toHaveBeenCalledWith(input);
  });

  it('should get item', async () => {
    const key = 'someKey';
    const spy = spyOn((CacheService as any).db, 'getFromCache');

    await service.getItem(key);

    expect(spy).toHaveBeenCalledWith(key);
  });

  it('should call clearCache', async () => {
    const spy = spyOn((CacheService as any).db, 'clearCache');

    await service.clearCache();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
