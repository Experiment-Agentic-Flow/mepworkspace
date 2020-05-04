/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsErrorConfigModule } from './teklamep-shared-utils-error-config.module';

describe('TeklamepSharedUtilsErrorConfigModule', () => {
  beforeEach(async(() => {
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
