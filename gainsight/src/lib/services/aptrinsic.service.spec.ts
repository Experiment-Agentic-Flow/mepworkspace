/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@contentselectorworkspacenew/ps/gainsight';

describe('AptrinsicService', () => {
  let aptrinsicService: AptrinsicService;
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [AptrinsicService]
    });
    aptrinsicService = TestBed.get(AptrinsicService);
  }));

  it('should create', () => {
    expect(aptrinsicService).toBeTruthy();
  });

  it('should call track', () => {
    window[aptrinsicService.aptrinsic] = () => {};
    spyOn(window as any, aptrinsicService.aptrinsic).and.callFake(() => {});
    aptrinsicService.aptrinsicTrack({}, {});
    expect(window[aptrinsicService.aptrinsic]).toHaveBeenCalledTimes(1);
    expect(window[aptrinsicService.aptrinsic]).toHaveBeenCalledWith(
      'track',
      {},
      {}
    );
  });
});
