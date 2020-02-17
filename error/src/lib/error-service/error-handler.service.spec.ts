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

  using
    .cases([null], [undefined])
    .it('toggle warning - invalid warning', warning => {
      const spyWarning = spyOn(service.keyWarning, 'next');

      service.toggleWarning(warning);

      expect(spyWarning).toHaveBeenCalledTimes(0);
    });
  using
    .cases(
      [{ name: 'noData', type: 'warning' }, false],
      [{ name: 'noData', type: 'warning' }, true]
    )
    .it('toggle warning', (warning, close) => {
      const spyWarning = spyOn(service.keyWarning, 'next');

      service.toggleWarning(warning, close);

      expect(spyWarning).toHaveBeenCalledTimes(1);
      expect(spyWarning).toHaveBeenCalledWith({ warning, close });
    });

  using.cases([null], [undefined]).it('show error - invalid error', error => {
    const spyError = spyOn(service.keyError, 'next');

    service.showError(error);

    expect(spyError).toHaveBeenCalledTimes(0);
  });

  using
    .cases(
      [{ name: 'serverError', type: 'error' }],
      [{ name: 'serverError', type: 'error' }]
    )
    .it('show error', error => {
      const spyError = spyOn(service.keyError, 'next');

      service.showError(error);

      expect(spyError).toHaveBeenCalledTimes(1);
      expect(spyError).toHaveBeenCalledWith(error);
    });

  // it('make warning disappear', () => {
  //   const spy = spyOn(service.keyWarning, 'next').and.callThrough();

  //   service.noDisplayDataWarning();

  //   expect(spy).toHaveBeenCalledTimes(1);
  // });

  using
    .cases(
      [UNAUTHORIZED, util.logInNeeded],
      [FORBIDDEN, util.logInNeeded],
      [NETWORK_AUTHENTICATION_REQUIRED, util.logInNeeded],
      [NO_INTERNET_STATUS_CODE, util.serverError],
      [INTERNAL_SERVER_ERROR, util.serverError],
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

  using
    .cases([NOT_FOUND, util.webAddressNotFound])
    .it('Error types - warnings', (statusError, errorName) => {
      const spyWarning = spyOn(service.keyWarning, 'next').and.callThrough();
      const error = new HttpErrorResponse({ status: statusError });

      service.handleError(error);

      expect(spyWarning).toHaveBeenCalledWith({
        warning: errorName,
        close: false
      });
      expect(spyWarning).toHaveBeenCalledTimes(1);
    });

  using.cases([undefined], [null]).it('error is undefined', value => {
    service.handleError(value);
    const spy = spyOn(service.keyError, 'next').and.callThrough();
    expect(spy).toHaveBeenCalledTimes(0);
  });
});
