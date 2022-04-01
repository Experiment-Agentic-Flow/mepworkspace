/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from './aptrinsic.service';

describe('AptrinsicService', () => {
  let service: AptrinsicService;
  const aptrinsic = 'aptrinsic';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AptrinsicService],
    });
    service = TestBed.inject(AptrinsicService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call track', () => {
    window[aptrinsic] = () => {};
    spyOn(window as any, aptrinsic).and.callFake(() => {});
    service.aptrinsicTrack({}, {});
    expect(window[aptrinsic]).toHaveBeenCalledTimes(1);
    expect(window[aptrinsic]).toHaveBeenCalledWith('track', {}, {});
  });
});
