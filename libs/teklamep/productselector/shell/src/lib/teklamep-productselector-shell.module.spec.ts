/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import * as shellModule from './teklamep-productselector-shell.module';
import { TeklamepSharedUtilsPipesMarkTextModule } from '@hcworkspace/teklamep/shared/utils/pipes/mark-text';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';

describe('PsProductSelectorShellModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        shellModule.TeklamepProductselectorShellModule,
        TeklamepSharedUtilsPipesMarkTextModule,
        TeklamepSharedLoadingScreenModule
      ]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(shellModule.TeklamepProductselectorShellModule).toBeDefined();
  });
});
