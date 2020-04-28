/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedDevextremeTestDoublesModule } from './shared-devextreme-test-doubles.module';

describe('SharedDevextremeTestDoublesModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedDevextremeTestDoublesModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(SharedDevextremeTestDoublesModule).toBeDefined();
  });
});
