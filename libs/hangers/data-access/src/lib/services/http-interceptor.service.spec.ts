/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { HttpInterceptorService } from './http-interceptor.service';
import { TokenProvider } from './token.provider';

describe('HttpInterceptorService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [TokenProvider]
    })
  );

  it('should be created', () => {
    const service: HttpInterceptorService = TestBed.inject(HttpInterceptorService);
    expect(service).toBeTruthy();
  });
});
