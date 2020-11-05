/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from './aptrinsic.service';

describe('AptrinsicService', () => {
  let service: AptrinsicService;

  beforeEach(() => {
    service = TestBed.inject(AptrinsicService);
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
