/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedLoadingScreenModule } from './teklamep-shared-loading-screen.module';

describe('TeklamepSharedLoadingScreenModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedLoadingScreenModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepSharedLoadingScreenModule).toBeDefined();
  });
});
