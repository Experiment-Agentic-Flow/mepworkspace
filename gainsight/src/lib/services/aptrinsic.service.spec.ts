/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AptrinsicService } from './aptrinsic.service';
import { TestBed } from '@angular/core/testing';

describe('Aptrinsic Service', () => {
  let service: AptrinsicService;

  beforeEach(() => {
    service = TestBed.get(AptrinsicService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call track', () => {
    window[service.aptrinsic] = () => {};
    spyOn(window as any, service.aptrinsic).and.callFake(() => {});
    service.aptrinsicTrack({}, {});
    expect(window[service.aptrinsic]).toHaveBeenCalledTimes(1);
    expect(window[service.aptrinsic]).toHaveBeenCalledWith('track', {}, {});
  });
});
