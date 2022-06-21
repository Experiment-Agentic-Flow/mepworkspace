/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserConfig } from '../user-config/user-config';

@Injectable({
  providedIn: 'root',
})
export class AuthorizationInterceptor implements HttpInterceptor {
  constructor() {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (UserConfig.GetAccessToken) {
      req = req.clone({ headers: req.headers.set('Authorization', `Bearer ${UserConfig.GetAccessToken}`) });
    }

    return next.handle(req);
  }
}
