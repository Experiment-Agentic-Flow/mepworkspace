/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { IdentifyService } from './identify.service';

describe('IdentifyService', () => {
  let service: IdentifyService;
  const aptrinsic = 'aptrinsic';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [IdentifyService],
    });
    service = TestBed.inject(IdentifyService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('setupAptrinsic', () => {
    const user = 'someUser';
    const account = 'someAccount';
    window[aptrinsic] = () => {};
    spyOn(window as any, aptrinsic).and.callFake(() => {});
    service.setupAptrinsic(user as any, account as any, 'someKey');
    expect(window[aptrinsic]).toHaveBeenCalledTimes(1);
    expect(window[aptrinsic]).toHaveBeenCalledWith('identify', user, account);
  });

  it('setupAptrinsic null track function', () => {
    const user = 'someUser';
    const account = 'someAccount';
    window[aptrinsic] = undefined;
    service.setupAptrinsic(user as any, account as any, '');
    expect(window[aptrinsic]).toBeUndefined();
  });
});
