/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsUserConfigModule } from './teklamep-shared-utils-user-config.module';

describe('TeklamepSharedUtilsUserConfigModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUtilsUserConfigModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepSharedUtilsUserConfigModule).toBeDefined();
  });
});
