/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { TestBed, ComponentFixture } from '@angular/core/testing';
import * as shellModule from './es-element-selector-shell.module';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

describe('EsElementSelectorShellModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [shellModule.EsElementSelectorShellModule]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(shellModule.EsElementSelectorShellModule).toBeDefined();
  });

  it('test HTTPLoadFactory method', () => {
    let httpClient: HttpClient;
    let expectedResult = new TranslateHttpLoader(
      httpClient,
      './assets/i18n/',
      '.json'
    );

    let spy = shellModule.HttpLoaderFactory(httpClient);

    expect(spy).toEqual(expectedResult);
  });
});
