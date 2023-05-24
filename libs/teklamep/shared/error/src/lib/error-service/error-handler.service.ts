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
import * as util from '@hcworkspace/teklamep/shared/utils/error-config';

@Injectable()
export class ErrorHandlerService implements ErrorHandler {
  keyError = new BehaviorSubject(null);
  resetBehaviourSubject = new BehaviorSubject<void>(null);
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
   * Gets reset errors and warnings 
   */
    get ResetErrorsAndWarnings(): Observable<any> {
      return this.resetBehaviourSubject;
    }

  /**
   * Handles error
   * @param error: any
   */
  public handleError(error: any): void {
    if (error) {
      if (error instanceof HttpErrorResponse || error.status !== undefined) {
        switch (true) {
          case this.isAuthorizationError(error.status):
            this.keyError.next(util.logInNeeded);
            break;
          case this.isServerError(error.status):
            this.keyError.next(util.serverError);
            break;
          case this.resourceNotFound(error.status):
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
   * Check if the error status is a resource not found error
   * @param errorStatus error status code
   */
  private resourceNotFound(errorStatus: number): boolean {
    return errorStatus >= NOT_FOUND && errorStatus <= util.MAX_NOT_FOUND_STATUS;
  }

  /**
   * Check if the status is a server error code
   * @param errorStatus error status
   */
  private isServerError(errorStatus: number): boolean {
    return (
      (errorStatus >= INTERNAL_SERVER_ERROR && errorStatus <= util.MAX_SERVER_ERROR_STATUS) ||
      errorStatus === util.NO_INTERNET_STATUS_CODE
    );
  }

  /**
   * Check if the status is an Authorization error code
   * @param errorStatus error status
   */
  private isAuthorizationError(errorStatus: number): boolean {
    switch (errorStatus) {
      case UNAUTHORIZED:
      case NETWORK_AUTHENTICATION_REQUIRED:
      case FORBIDDEN:
        return true;
    }
    return false;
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

    public resetErrorsAndWarnings() {
      this.resetBehaviourSubject.next();
    }

}
