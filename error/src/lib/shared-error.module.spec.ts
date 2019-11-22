/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { TestBed, inject } from '@angular/core/testing';
import { SharedErrorModule, } from './shared-error.module';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('SharedErrorModule', () => {
  let translateService: TranslocoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        SharedErrorModule,
        HttpClientTestingModule,
        TranslocoModule
      ]
    }).compileComponents();
  });

  beforeEach(inject([TranslocoService], (service: TranslocoService) => {
    translateService = service;
    translateService.setDefaultLang('en');
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create module', () => {
    expect(SharedErrorModule).toBeDefined();
  });
});
