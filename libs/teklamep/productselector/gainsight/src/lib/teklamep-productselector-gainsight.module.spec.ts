/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepProductselectorGainsightModule } from './teklamep-productselector-gainsight.module';

describe('PsGainsightModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepProductselectorGainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepProductselectorGainsightModule).toBeDefined();
  });
});
