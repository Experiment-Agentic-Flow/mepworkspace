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
import { BehaviorSubject, Observable } from 'rxjs';
import * as util from '@contentselectorworkspacenew/shared/utils/error-config';

@Injectable()
export class ErrorHandlerService implements ErrorHandler {
  keyError = new BehaviorSubject(null);
  keyWarning = new BehaviorSubject<{
    warning: { name: string; type: string };
    close: boolean;
  }>(null);
  currentKeyError = this.keyError.asObservable();
  currentKeyWarning = this.keyWarning.asObservable();

  constructor() {}

  /**
   * Gets current key warning
   */
  get CurrentKeyWarning(): Observable<{
    warning: { name: string; type: string };
    close: boolean;
  }> {
    return this.currentKeyWarning;
  }

  /**
   * Gets current key error
   */
  get CurrentKeyError(): Observable<any> {
    return this.currentKeyError;
  }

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
            this.keyWarning.next({
              warning: util.webAddressNotFound,
              close: false
            });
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

  /**
   * Toggles warning
   * @param warning warning
   * @param [close] closing warning boolean
   */
  public toggleWarning(warning: { name: string; type: string }, close = false) {
    // if warning exists, we pass the value to be emitted to the component that closes/shows the warning
    if (!!warning) {
      this.keyWarning.next({ warning, close });
    }
  }

  /**
   * Shows error
   * @param error error
   */
  public showError(error: { name: string; type: string }) {
    // if error exists, we pass the value to be emitted to the component that shows the error
    if (!!error) {
      this.keyError.next(error);
    }
  }
}
