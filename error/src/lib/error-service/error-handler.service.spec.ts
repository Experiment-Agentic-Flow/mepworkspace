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

  it('When rejection is null', () => {
    const spyError = spyOn(service.keyError, 'next').and.callThrough();
    const spyWarning = spyOn(service.keyWarning, 'next').and.callThrough();
    const error = new Error('General error');

    service.handleError(error);
    service.noDataError();

    expect(service.keyError.value).toEqual('General error');
    expect(spyError).toHaveBeenCalledWith(error.message);
    expect(spyError).toHaveBeenCalledTimes(1);
    expect(spyWarning).toHaveBeenCalledTimes(1);
  });
});
