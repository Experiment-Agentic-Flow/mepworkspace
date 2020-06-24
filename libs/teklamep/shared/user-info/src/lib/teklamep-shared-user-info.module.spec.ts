/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedUserInfoModule } from './teklamep-shared-user-info.module';

describe('TeklamepSharedUserInfoModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUserInfoModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedUserInfoModule).toBeDefined();
  });
});
