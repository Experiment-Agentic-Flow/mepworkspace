/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsErrorConfigModule } from './teklamep-shared-utils-error-config.module';

describe('TeklamepSharedUtilsErrorConfigModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUtilsErrorConfigModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepSharedUtilsErrorConfigModule).toBeDefined();
  });
});
