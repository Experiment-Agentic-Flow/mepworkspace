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
  }));

  it('should create', () => {
    aptrinsicService = TestBed.get(AptrinsicService);
    expect(aptrinsicService).toBeTruthy();
  });
});
