/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedGainsightModule } from './shared-gainsight.module';

describe('SharedGainsightModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedGainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedGainsightModule).toBeDefined();
  });
});
