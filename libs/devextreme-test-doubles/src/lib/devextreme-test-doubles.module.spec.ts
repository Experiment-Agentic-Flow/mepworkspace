/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from './devextreme-test-doubles.module';

describe('DevextremeTestDoublesModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(DevextremeTestDoublesModule).toBeDefined();
  });
});
