/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedDataAccessMsdsModule } from './teklamep-shared-data-access-msds.module';

describe('TeklamepSharedDataAccessMsdsModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedDataAccessMsdsModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepSharedDataAccessMsdsModule).toBeDefined();
  });
});
