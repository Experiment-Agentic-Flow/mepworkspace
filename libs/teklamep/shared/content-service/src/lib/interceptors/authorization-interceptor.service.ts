/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

@Injectable({
  providedIn: 'root',
})
export class AuthorizationInterceptor implements HttpInterceptor {
  constructor() {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (req.url.includes('trimble') || req.url.includes('predefineddimensionsservice')) {
      if (UserConfig.AccessToken) {
        req = req.clone({ headers: req.headers.set('Authorization', `Bearer ${UserConfig.AccessToken}`) });
      } else {
        return throwError({ status: 401 });
      }
    }

    return next.handle(req);
  }
}
