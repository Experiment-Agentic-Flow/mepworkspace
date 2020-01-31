/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { Injectable, ErrorHandler } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  UNAUTHORIZED,
  INTERNAL_SERVER_ERROR,
  NETWORK_AUTHENTICATION_REQUIRED,
  NOT_FOUND,
  FORBIDDEN
} from 'http-status-codes';
import { BehaviorSubject } from 'rxjs';
import * as util from '@contentselectorworkspacenew/shared/utils/error-config';

@Injectable()
export class ErrorHandlerService implements ErrorHandler {
  keyError = new BehaviorSubject(null);
  keyWarning = new BehaviorSubject(null);
  currentKeyError = this.keyError.asObservable();
  currentKeyWarning = this.keyWarning.asObservable();

  constructor() {}

  /**
   * Handles error
   * @param error: any
   */
  public handleError(error: any): void {
    if (error) {
      if (error instanceof HttpErrorResponse || error.status !== undefined) {
        switch (true) {
          case error.status === UNAUTHORIZED:
          case error.status === NETWORK_AUTHENTICATION_REQUIRED:
          case error.status === FORBIDDEN:
            this.keyError.next(util.logInNeeded);
            break;
          case error.status >= INTERNAL_SERVER_ERROR &&
            error.status <= util.MAX_SERVER_ERROR_STATUS:
          case error.status === util.NO_INTERNET_STATUS_CODE:
            this.keyError.next(util.serverError);
            break;
          case error.status >= NOT_FOUND &&
            error.status <= util.MAX_NOT_FOUND_STATUS:
            this.keyError.next(util.webAddressNotFound);
            break;
          default:
            this.keyError.next(util.generalError);
            break;
        }
      } else {
        this.keyError.next(util.generalError);
      }
    }
  }

  public noDataError() {
    this.keyWarning.next(util.noData);
  }
  public noData() {
    this.keyError.next(util.noDataError);
  }

  public noDisplayDataWarning() {
    this.keyWarning.next(null);
  }

}
