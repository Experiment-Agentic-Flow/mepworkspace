/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { ErrorResponse } from '@contentselectorworkspacenew/shared/error';

@Injectable({
  providedIn: 'root'
})
export class HttpErrorInterceptor implements HttpInterceptor {
  constructor() {}

  // catch HTTP request errors and change their format
  // some error properties are unserialiazable or hold no value and will not be passed futher.
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((err: HttpErrorResponse) => {
        const errorResponse: ErrorResponse = {};
        if (err.error instanceof ErrorEvent) {
          // client-side error
          errorResponse.message = err.error.message;
        } else {
          // server-side error
          errorResponse.name = err.name;
          errorResponse.message = err.message;
          errorResponse.statusText = err.statusText;
          errorResponse.url = err.url;
        }
        errorResponse.status = err.status;
        return throwError(errorResponse);
      })
    );
  }
}
