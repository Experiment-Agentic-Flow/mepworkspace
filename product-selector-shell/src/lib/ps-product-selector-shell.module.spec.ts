/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { PsProductSelectorShellModule } from './ps-product-selector-shell.module';

describe('PsProductSelectorShellModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PsProductSelectorShellModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(PsProductSelectorShellModule).toBeDefined();
  });
});
