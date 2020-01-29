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

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        const errorResponse: ErrorResponse = {};
        if (error.error instanceof ErrorEvent) {
          // client-side error
          errorResponse.message = error.error.message;
        } else {
          // server-side error
          errorResponse.name = error.name;
          errorResponse.message = error.message;
          errorResponse.statusText = error.statusText;
          errorResponse.url = error.url;
          errorResponse.status = error.status;
        }
        return throwError(errorResponse);
      })
    );
  }
}
