/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import * as shellModule from './ps-product-selector-shell.module';
import { SharedUtilsPipesMarkTextModule } from '@contentselectorworkspacenew/shared/utils/pipes/mark-text';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';

describe('PsProductSelectorShellModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        shellModule.PsProductSelectorShellModule,
        SharedUtilsPipesMarkTextModule,
        SharedLoadingScreenModule
      ]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(shellModule.PsProductSelectorShellModule).toBeDefined();
  });
});
