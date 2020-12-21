/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
// import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
// import { Observable } from 'rxjs';
import { TokenProvider } from './token.provider';

@Injectable({
  providedIn: 'root'
})
export class HttpInterceptorService /*implements HttpInterceptor*/ {
  constructor(private token: TokenProvider) {}

  // intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
  //   request = request.clone({
  //     setHeaders: {
  //       Authorization: `Bearer ${this.token.getToken()}`,
  //       Accept: 'application/json'
  //     }
  //   });

  //   return next.handle(request);
  // }
}
