/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedGainsightModule } from './teklamep-shared-gainsight.module';

describe('TeklamepSharedGainsightModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedGainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedGainsightModule).toBeDefined();
  });
});
