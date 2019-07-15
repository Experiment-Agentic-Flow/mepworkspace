import { Injectable, ErrorHandler, Injector, NgZone, Input, Output } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { UNAUTHORIZED,INTERNAL_SERVER_ERROR ,SERVICE_UNAVAILABLE,NETWORK_AUTHENTICATION_REQUIRED,BAD_REQUEST,NOT_FOUND, FORBIDDEN} from 'http-status-codes';
import { Store, select, createAction } from '@ngrx/store';
// tslint:disable-next-line: nx-enforce-module-boundaries
import {MessageAlertComponent} from 'libs/shared/error/src/lib/message-alert/message-alert.component'
import { BehaviorSubject } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService implements ErrorHandler{
  
  
  key=new BehaviorSubject(null);
  currentKey = this.key.asObservable();

  rejection: HttpErrorResponse;
  constructor(private readonly injector: Injector, private readonly zone: NgZone) { }

 public handleError(error: any): void {
    if (error.rejection) {
      console.log("a");
      this.rejection = error.rejection;
      switch (true) {
        case this.rejection.status === UNAUTHORIZED:
        case this.rejection.status === NETWORK_AUTHENTICATION_REQUIRED :
          case this.rejection.status === FORBIDDEN:
          this.key.next("Log in needed");
          
          break;
        case this.rejection.status === SERVICE_UNAVAILABLE:
          this.key.next("No internet");
          break;
        case this.rejection.status ===INTERNAL_SERVER_ERROR :
          this.key.next("Server error");
          break;
        case this.rejection.status===  NOT_FOUND:
          this.key.next("Web address not found");
          break;
        default:
          this.key.next("General error");
          break;
      
      }
    }
    else{
      this.key.next("No internet");
    } 

    }

    
}
