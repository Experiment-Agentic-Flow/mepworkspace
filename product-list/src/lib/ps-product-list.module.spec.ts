/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { PsProductListModule } from './ps-product-list.module';

describe('PsProductListModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PsProductListModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PsProductListModule).toBeDefined();
  });
});
