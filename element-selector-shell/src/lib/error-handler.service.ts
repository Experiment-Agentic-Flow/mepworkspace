import { Injectable, ErrorHandler } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { UNAUTHORIZED, INTERNAL_SERVER_ERROR, SERVICE_UNAVAILABLE, NETWORK_AUTHENTICATION_REQUIRED, BAD_REQUEST, NOT_FOUND, FORBIDDEN } from 'http-status-codes';
import { BehaviorSubject } from 'rxjs';
import * as env from '../../../../../apps/elementselector/src/environments/environment';

const MAX_SERVER_ERROR_STATUS = 599;
const MAX_NOT_FOUND_STATUS = 499;

@Injectable()
export class ErrorHandlerService implements ErrorHandler {



  key = new BehaviorSubject(null);
  currentKey = this.key.asObservable();

  rejection: HttpErrorResponse;
  constructor() { }

  public handleError(error: any): void {
    if (error.rejection) {
      this.rejection = error.rejection;
      switch (true) {
        case this.rejection.status === UNAUTHORIZED:
        case this.rejection.status === NETWORK_AUTHENTICATION_REQUIRED:
        case this.rejection.status === FORBIDDEN:
          this.key.next(env.logInNeeded);
          break;
        case this.rejection.status === SERVICE_UNAVAILABLE:
          this.key.next(env.noInternet);
          break;
        case this.rejection.status >= INTERNAL_SERVER_ERROR && this.rejection.status <= MAX_SERVER_ERROR_STATUS:
          this.key.next(env.serverError);
          break;
        case this.rejection.status >= NOT_FOUND && this.rejection.status <= MAX_NOT_FOUND_STATUS:
          this.key.next(env.webAddressNotFound);
          break;
        default:
          this.key.next(env.generalError);
          break;

      }
    }
    else {
      this.key.next(env.generalError);
    }

  }


}
