import { Injectable, ErrorHandler } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { UNAUTHORIZED, INTERNAL_SERVER_ERROR, SERVICE_UNAVAILABLE, NETWORK_AUTHENTICATION_REQUIRED, BAD_REQUEST, NOT_FOUND, FORBIDDEN } from 'http-status-codes';
import { BehaviorSubject } from 'rxjs';


const MAX_SERVER_ERROR_STATUS = 599;
const MAX_NOT_FOUND_STATUS = 499;

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService implements ErrorHandler {



  key = new BehaviorSubject(null);
  currentKey = this.key.asObservable();

  rejection: HttpErrorResponse;
  constructor() { }

  public handleError(error: any): void {
    if (error.rejection) {
      console.log("a");
      this.rejection = error.rejection;
      switch (true) {
        case this.rejection.status === UNAUTHORIZED:
        case this.rejection.status === NETWORK_AUTHENTICATION_REQUIRED:
        case this.rejection.status === FORBIDDEN:
          this.key.next("Log in needed");
          break;
        case this.rejection.status === SERVICE_UNAVAILABLE:
          this.key.next("No internet");
          break;
        case this.rejection.status >= INTERNAL_SERVER_ERROR && this.rejection.status < MAX_SERVER_ERROR_STATUS:
          this.key.next("Server error");
          break;
        case this.rejection.status >= NOT_FOUND && this.rejection.status < MAX_NOT_FOUND_STATUS:
          this.key.next("Web address not found");
          break;
        default:
          this.key.next("General error");
          break;

      }
    }
    else {
      this.key.next("No internet");
    }

  }


}
