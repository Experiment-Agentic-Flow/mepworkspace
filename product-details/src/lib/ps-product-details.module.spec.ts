/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { PsProductDetailsModule } from './ps-product-details.module';

describe('PsProductDetailsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PsProductDetailsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PsProductDetailsModule).toBeDefined();
  });
});
