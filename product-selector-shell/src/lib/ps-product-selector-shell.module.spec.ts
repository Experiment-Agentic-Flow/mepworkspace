/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { PsProductSelectorShellModule } from './ps-product-selector-shell.module';
import { SharedUtilsPipesMarkTextModule } from '@contentselectorworkspacenew/shared/utils/pipes/mark-text';

describe('PsProductSelectorShellModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PsProductSelectorShellModule, SharedUtilsPipesMarkTextModule]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(PsProductSelectorShellModule).toBeDefined();
  });
});
