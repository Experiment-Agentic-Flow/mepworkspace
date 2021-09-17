/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepProductselectorGainsightModule } from './teklamep-productselector-gainsight.module';

describe('PsGainsightModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepProductselectorGainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepProductselectorGainsightModule).toBeDefined();
  });
});
