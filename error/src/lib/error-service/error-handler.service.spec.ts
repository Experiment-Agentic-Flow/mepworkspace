/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ErrorHandlerService } from './error-handler.service';
import { ErrorHandler } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { using } from 'jasmine-test-cases';
import * as util from '@contentselectorworkspacenew/shared/utils/error-config';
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

    service.handleError(util.generalError);

    expect(service.keyError.value).toEqual(util.generalError);
    expect(spyError).toHaveBeenCalledWith(util.generalError);
    expect(spyError).toHaveBeenCalledTimes(1);
  });

  it('Send noData warning', () => {
    const spyWarning = spyOn(service.keyWarning, 'next').and.callThrough();

    service.noDataError();

    expect(service.keyWarning.value).toEqual(util.noData);
    expect(spyWarning).toHaveBeenCalledTimes(1);
  });

  it('make warning disappear', () => {
    const spy = spyOn(service.keyWarning, 'next').and.callThrough();

    service.noDisplayDataWarning();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      [UNAUTHORIZED, util.logInNeeded],
      [FORBIDDEN, util.logInNeeded],
      [NETWORK_AUTHENTICATION_REQUIRED, util.logInNeeded],
      [NO_INTERNET_STATUS_CODE, util.serverError],
      [INTERNAL_SERVER_ERROR, util.serverError],
      [NOT_FOUND, util.webAddressNotFound],
      [null, util.generalError]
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
