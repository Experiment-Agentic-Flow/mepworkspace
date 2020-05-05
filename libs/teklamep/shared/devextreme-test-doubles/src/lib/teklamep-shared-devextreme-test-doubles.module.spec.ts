/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedDevextremeTestDoublesModule } from './teklamep-shared-devextreme-test-doubles.module';

describe('SharedDevextremeTestDoublesModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedDevextremeTestDoublesModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepSharedDevextremeTestDoublesModule).toBeDefined();
  });
});
