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

  // using
  //   .cases(
  //     [FORBIDDEN, 'Log in needed'],
  //     [NETWORK_AUTHENTICATION_REQUIRED, 'Log in needed'],
  //     [UNAUTHORIZED, 'Log in needed'],
  //     [SERVICE_UNAVAILABLE, 'No internet'],
  //     [INTERNAL_SERVER_ERROR, 'Server error'],
  //     [512, 'Server error'],
  //     [NOT_FOUND, 'Web address not found'],
  //     [499, 'Web address not found'],
  //     [null, 'General error'],
  //     [0, 'General error']
  //   )
  //   .it('Should treat errors correctly (test case)', (statusCode, key) => {
  //     const error = new Error(key);
  //     const spy = spyOn(service.key, 'next').and.callThrough();
  //     (error as any).rejection = new HttpErrorResponse({
  //       status: statusCode
  //     });
  //     service.handleError(error);
  //     expect(service.key.value).toEqual(key);
  //     expect(spy).toHaveBeenCalledWith(error.message);
  //     expect(spy).toHaveBeenCalledTimes(1);
  //   });

  it('When rejection is null', () => {
    const spy = spyOn(service.key, 'next').and.callThrough();
    const error = new Error('General error');
    service.handleError(error);
    expect(service.key.value).toEqual('General error');
    expect(spy).toHaveBeenCalledWith(error.message);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
