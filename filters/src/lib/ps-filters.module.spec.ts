/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { PsFiltersModule } from './ps-filters.module';

describe('PsFiltersModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PsFiltersModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PsFiltersModule).toBeDefined();
  });
});
