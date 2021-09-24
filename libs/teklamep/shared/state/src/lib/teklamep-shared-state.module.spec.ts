/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedStateModule } from './teklamep-shared-state.module';

describe('TeklamepSharedStateModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedStateModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedStateModule).toBeDefined();
  });
});
