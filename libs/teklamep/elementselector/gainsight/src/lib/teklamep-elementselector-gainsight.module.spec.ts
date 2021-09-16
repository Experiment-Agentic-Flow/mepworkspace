/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepElementselectorGainsightModule } from './teklamep-elementselector-gainsight.module';

describe('TeklamepElementselectorGainsightModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepElementselectorGainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepElementselectorGainsightModule).toBeDefined();
  });
});
