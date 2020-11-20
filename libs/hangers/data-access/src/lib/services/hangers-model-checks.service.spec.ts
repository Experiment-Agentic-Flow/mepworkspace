/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient, HttpHandler } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { HangersModelChecksService } from './hangers-model-checks.service';
import { HttpService } from './http.service';
import { URLProvider } from './url.provider';

describe('HangersModelChecksService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [URLProvider, HttpHandler, HttpClient, HttpService]
    })
  );

  it('should be created', () => {
    const service: HangersModelChecksService = TestBed.inject(HangersModelChecksService);
    expect(service).toBeTruthy();
  });
});
