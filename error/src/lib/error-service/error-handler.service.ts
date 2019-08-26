/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { Injectable, ErrorHandler } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  UNAUTHORIZED,
  INTERNAL_SERVER_ERROR,
  SERVICE_UNAVAILABLE,
  NETWORK_AUTHENTICATION_REQUIRED,
  BAD_REQUEST,
  NOT_FOUND,
  NO_CONTENT,
  FORBIDDEN
} from 'http-status-codes';
import { BehaviorSubject } from 'rxjs';
import * as util from '@contentselectorworkspacenew/es/util';

const MAX_SERVER_ERROR_STATUS = 599;
const MAX_NOT_FOUND_STATUS = 499;

@Injectable()
export class ErrorHandlerService implements ErrorHandler {
  key = new BehaviorSubject(null);
  currentKey = this.key.asObservable();

  constructor() { }

  /**
   * Handles error
   * @param error: any
   */
  public handleError(error: any): void {
    console.log(error);
    console.log('entered in handler service');
    if (error) {
      if (error instanceof HttpErrorResponse) {
        switch (true) {
          case error.status === UNAUTHORIZED:
          case error.status === NETWORK_AUTHENTICATION_REQUIRED:
          case error.status === FORBIDDEN:
            this.key.next(util.logInNeeded);
            break;
          case error.status === NO_CONTENT:
            this.key.next(util.noData);
            console.log('case of no data from switch');
            break;
          case error.status === SERVICE_UNAVAILABLE:
            this.key.next(util.noInternet);
            break;
          case error.status >= INTERNAL_SERVER_ERROR &&
            error.status <= MAX_SERVER_ERROR_STATUS:
            this.key.next(util.serverError);
            break;
          case error.status >= NOT_FOUND &&
            error.status <= MAX_NOT_FOUND_STATUS:
            this.key.next(util.webAddressNotFound);
            console.log('web adress not found');
            break;
          default:
            this.key.next(util.generalError);
            console.log(error);
            console.log('error from general error of type http error');
            break;
        }
      } else {
        this.key.next(util.generalError);
        console.log('general error');
      }
    }
  }

  // /**
  //  * data error
  //  * @param error: any
  //  */
  // public noDataError() {
  //   this.key.next(util.noData);
  //   console.log('noContent Error active');
  // }

  public noDisplayData() {
    this.key.next(null);
  }
}

