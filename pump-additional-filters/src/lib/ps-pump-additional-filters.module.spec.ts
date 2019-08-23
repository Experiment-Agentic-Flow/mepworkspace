/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { PsPumpAdditionalFiltersModule } from './ps-pump-additional-filters.module';

describe('PsPumpAdditionalFiltersModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PsPumpAdditionalFiltersModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PsPumpAdditionalFiltersModule).toBeDefined();
  });
});
