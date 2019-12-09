/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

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

  it('test HTTPLoadFactory method', () => {
    const httpClient: HttpClient = new HttpClient(null);
    const expectedResult = new TranslateHttpLoader(
      httpClient,
      './assets/i18n/',
      '.json'
    );

    const spy = shellModule.HttpLoaderFactory(httpClient);

    expect(spy).toEqual(expectedResult);
  });
});
