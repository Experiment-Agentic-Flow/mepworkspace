/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { TestBed, ComponentFixture } from '@angular/core/testing';
import * as shellModule from './es-element-selector-shell.module';
import { HttpClient, HttpHandler } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

describe('EsElementSelectorShellModule', () => {
  let httpHandler: HttpHandler;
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
    const httpClient: HttpClient = new HttpClient(httpHandler);
    const expectedResult = new TranslateHttpLoader(
      httpClient,
      './assets/i18n/',
      '.json'
    );

    const spy = shellModule.HttpLoaderFactory(httpClient);

    expect(spy).toEqual(expectedResult);
  });
});
