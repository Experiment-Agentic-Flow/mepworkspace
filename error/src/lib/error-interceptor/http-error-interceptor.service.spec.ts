/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { HttpErrorInterceptor } from './http-error-interceptor.service';
import { throwError } from 'rxjs';
import { using } from 'jasmine-test-cases';

describe('HttpErrorInterceptor Service', () => {
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;
  let interceptor: HttpErrorInterceptor;

  beforeEach(() => {
    const testBed = TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: HTTP_INTERCEPTORS,
          useClass: HttpErrorInterceptor,
          multi: true
        }
      ]
    });
    httpMock = testBed.get(HttpTestingController);
    httpClient = testBed.get(HttpClient);
    interceptor = TestBed.get(HttpErrorInterceptor);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  it('test http interceptor is initialized', () => {
    expect(interceptor).toBeTruthy();
    expect(interceptor).not.toBeUndefined();
  });

  using
    // server error
    .cases(
      [
        {
          error: new Error('Server Error'),
          message: 'Server Error',
          status: 404,
          name: 'Error404',
          headers: { url: 'mock' },
          statusText: 'Error 404',
          url: 'MockURL'
        },
        {
          error: undefined,
          message: 'Server Error',
          status: 404,
          name: 'Error404',
          headers: undefined,
          statusText: 'Error 404',
          url: 'MockURL'
        }
      ],
      // client error
      [
        {
          error: new ErrorEvent('Client error', { message: 'Client error' })
        },
        {
          message: 'Client error'
        }
      ]
    )
    .it('test intercept server errors', (thrownError, expectedError) => {
      const httpRequestSpy = jasmine.createSpyObj('HttpRequest', [
        'doesNotMatter'
      ]);
      const httpHandlerSpy = jasmine.createSpyObj('HttpHandler', ['handle']);
      httpHandlerSpy.handle.and.returnValue(throwError(thrownError));
      interceptor.intercept(httpRequestSpy, httpHandlerSpy).subscribe(
        result => undefined,
        err => {
          expect(err.message).toEqual(expectedError.message);
          expect(err.status).toEqual(expectedError.status);
          expect(err.name).toEqual(expectedError.name);
          expect(err.headers).toEqual(expectedError.headers);
          expect(err.statusText).toEqual(expectedError.statusText);
          expect(err.url).toEqual(expectedError.url);
        }
      );
    });
});
