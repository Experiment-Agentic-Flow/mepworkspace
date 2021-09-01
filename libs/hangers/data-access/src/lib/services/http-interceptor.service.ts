/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HangersState } from '../+state/hangers.reducer';
import { Store } from '@ngrx/store';
import { take } from 'rxjs/operators';
import { getAccessToken, getHangersState } from '../+state/hangers.selectors';

@Injectable({
  providedIn: 'root',
})
export class HttpInterceptorService implements HttpInterceptor {
  constructor(private store: Store<HangersState>) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let token: string = null;

    this.store.select(getAccessToken).subscribe((accessToken) => (token = accessToken));
      
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    return next.handle(request);
  }
}
