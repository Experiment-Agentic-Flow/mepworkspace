/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { TeklamepProductselectorUtilModule } from './teklamep-productselector-util.module';

describe('PsUtilModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepProductselectorUtilModule]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepProductselectorUtilModule).toBeDefined();
  });
});
