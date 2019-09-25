/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { TestBed } from '@angular/core/testing';
import * as buttonModule from './shared-buttons.module';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

describe('SharedButtonsModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [buttonModule.SharedButtonsModule]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(buttonModule.SharedButtonsModule).toBeDefined();
  });

  it('test HTTPLoadFactory method', () => {
    const httpClient: HttpClient = new HttpClient(null);
    const expectedResult = new TranslateHttpLoader(
      httpClient,
      './assets/i18n',
      '.json'
    );

    const spy = buttonModule.HttpLoaderFactory(httpClient);

    expect(spy).toEqual(expectedResult);
  });
});
