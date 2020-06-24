/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepElementselectorGainsightModule } from './teklamep-elementselector-gainsight.module';

describe('TeklamepElementselectorGainsightModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepElementselectorGainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepElementselectorGainsightModule).toBeDefined();
  });
});
