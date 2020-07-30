/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedSingleOptionListModule } from './teklamep-shared-single-option-list.module';

describe('TeklamepSharedSingleOptionListModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedSingleOptionListModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedSingleOptionListModule).toBeDefined();
  });
});
