/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ErrorHandlerService } from './error-handler.service';
import { ErrorHandler } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { using } from 'jasmine-test-cases';
import {
  UNAUTHORIZED,
  FORBIDDEN,
  INTERNAL_SERVER_ERROR,
  NETWORK_AUTHENTICATION_REQUIRED,
  SERVICE_UNAVAILABLE,
  NOT_FOUND
} from 'http-status-codes';

const NO_INTERNET_STATUS_CODE = 0;

describe('ErrorHandlerService', () => {
  let service: ErrorHandlerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ErrorHandlerService,
        { provide: ErrorHandler, useClass: ErrorHandlerService }
      ]
    }).compileComponents();

    service = TestBed.get(ErrorHandlerService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    service = TestBed.get(ErrorHandlerService);
    expect(service).toBeTruthy();
  });

  it('When rejection is null', () => {
    const spyError = spyOn(service.keyError, 'next').and.callThrough();
    const generalError = { name: 'General error', type: 'error' };

    service.handleError(generalError);

    expect(service.keyError.value).toEqual(generalError);
    expect(spyError).toHaveBeenCalledWith(generalError);
    expect(spyError).toHaveBeenCalledTimes(1);
  });

  it('make warning disappear', () => {
    const spy = spyOn(service.keyWarning, 'next').and.callThrough();

    service.noDisplayDataWarning();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      [UNAUTHORIZED, { name: 'Log in needed', type: 'error' }],
      [FORBIDDEN, { name: 'Log in needed', type: 'error' }],
      [
        NETWORK_AUTHENTICATION_REQUIRED,
        { name: 'Log in needed', type: 'error' }
      ],
      [NO_INTERNET_STATUS_CODE, { name: 'Server error', type: 'error' }],
      [INTERNAL_SERVER_ERROR, { name: 'Server error', type: 'error' }],
      [NOT_FOUND, { name: 'Web address not found', type: 'warning' }],
      [null, { name: 'General error', type: 'error' }]
    )
    .it('Error types', (statusError, errorName) => {
      const spyErrors = spyOn(service.keyError, 'next').and.callThrough();
      const error = new HttpErrorResponse({ status: statusError });

      service.handleError(error);

      expect(service.keyError.value).toEqual(errorName);
      expect(spyErrors).toHaveBeenCalledWith(errorName);
      expect(spyErrors).toHaveBeenCalledTimes(1);
    });

  using.cases([undefined], [null]).it('error is undefined', value => {
    service.handleError(value);
    const spy = spyOn(service.keyError, 'next').and.callThrough();
    expect(spy).toHaveBeenCalledTimes(0);
  });
});
