// /*!
//  * Copyright (c) Trimble Inc. All rights reserved.
//  */
// import { TestBed } from '@angular/core/testing';
// import { HttpClientTestingModule } from '@angular/common/http/testing';
// import { ErrorHandlerService } from './error-handler.service';
// import { ErrorHandler } from '@angular/core';
// import { HttpErrorResponse } from '@angular/common/http';
// import { using } from 'jasmine-test-cases';
// import {
//   UNAUTHORIZED,
//   FORBIDDEN,
//   INTERNAL_SERVER_ERROR,
//   NETWORK_AUTHENTICATION_REQUIRED,
//   SERVICE_UNAVAILABLE,
//   NOT_FOUND
// } from 'http-status-codes';

// const NO_INTERNET_STATUS_CODE = 0;

// describe('ErrorHandlerService', () => {
//   let service: ErrorHandlerService;

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule],
//       providers: [
//         ErrorHandlerService,
//         { provide: ErrorHandler, useClass: ErrorHandlerService }
//       ]
//     }).compileComponents();

//     service = TestBed.get(ErrorHandlerService);
//   });

//   afterEach(() => {
//     TestBed.resetTestingModule();
//   });

//   // it('should be created', () => {
//   //   service = TestBed.get(ErrorHandlerService);
//   //   expect(service).toBeTruthy();
//   // });

//   // it('When rejection is null', () => {
//   //   const spyError = spyOn(service.keyError, 'next').and.callThrough();
//   //   const spyWarning = spyOn(service.keyWarning, 'next').and.callThrough();
//   //   const generalError = new Error('General error');

//   //   service.handleError(generalError);
//   //   service.noDataError();

//   //   expect(service.keyError.value).toEqual('General error');
//   //   expect(spyError).toHaveBeenCalledWith(generalError.message);
//   //   expect(spyError).toHaveBeenCalledTimes(1);
//   //   expect(spyWarning).toHaveBeenCalledTimes(1);
//   // });

//   // it('make warning disappear', () => {
//   //   const spy = spyOn(service.keyWarning, 'next').and.callThrough();

//   //   service.noDisplayDataWarning();

//   //   expect(spy).toHaveBeenCalledTimes(1);
//   // });

//   // using
//   //   .cases(
//   //     [UNAUTHORIZED, 'Log in needed'],
//   //     [FORBIDDEN, 'Log in needed'],
//   //     [NETWORK_AUTHENTICATION_REQUIRED, 'Log in needed'],
//   //     [NO_INTERNET_STATUS_CODE, 'Server error'],
//   //     [INTERNAL_SERVER_ERROR, 'Server error'],
//   //     [NOT_FOUND, 'Web address not found'],
//   //     [null, 'General error']
//   //   )
//   //   .it('Error types', (statusError, errorName) => {
//   //     const spyErrors = spyOn(service.keyError, 'next').and.callThrough();
//   //     const error = new HttpErrorResponse({ status: statusError });

//   //     service.handleError(error);

//   //     expect(service.keyError.value).toEqual(errorName);
//   //     expect(spyErrors).toHaveBeenCalledWith(errorName);
//   //     expect(spyErrors).toHaveBeenCalledTimes(1);
//   //   });

//   // using.cases([undefined], [null]).it('error is undefined', value => {
//   //   service.handleError(value);
//   //   const spy = spyOn(service.keyError, 'next').and.callThrough();
//   //   expect(spy).toHaveBeenCalledTimes(0);
//   // });
// });
