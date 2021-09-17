/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsNameofModule } from './teklamep-shared-utils-nameof.module';

describe('TeklamepSharedUtilsNameofModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUtilsNameofModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedUtilsNameofModule).toBeDefined();
  });
});
