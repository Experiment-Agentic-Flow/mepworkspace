/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedUserInfoModule } from './teklamep-shared-user-info.module';

describe('TeklamepSharedUserInfoModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUserInfoModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedUserInfoModule).toBeDefined();
  });
});
