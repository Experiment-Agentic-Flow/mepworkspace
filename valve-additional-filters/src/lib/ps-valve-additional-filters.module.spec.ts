/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { PsValveAdditionalFiltersModule } from './ps-valve-additional-filters.module';

describe('PsValveAdditionalFiltersModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PsValveAdditionalFiltersModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PsValveAdditionalFiltersModule).toBeDefined();
  });
});
