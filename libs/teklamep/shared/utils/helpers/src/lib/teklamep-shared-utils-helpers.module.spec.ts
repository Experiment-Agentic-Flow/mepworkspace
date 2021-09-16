/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsHelpersModule } from './teklamep-shared-utils-helpers.module';

describe('TeklamepSharedUtilsHelpersModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUtilsHelpersModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedUtilsHelpersModule).toBeDefined();
  });
});
