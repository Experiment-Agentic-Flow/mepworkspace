/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsUserConfigModule } from './teklamep-shared-utils-user-config.module';

describe('TeklamepSharedUtilsUserConfigModule', () => {
  beforeEach(async(() => {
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
