/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserConfig } from '../user-config/user-config';
import { UserConfig as SharedUserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

@Injectable({
  providedIn: 'root',
})
export class AuthorizationInterceptor implements HttpInterceptor {
  constructor() {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const accessToken = SharedUserConfig.BasePortalConfig?.accessToken ?? UserConfig.GetAccessToken;
    if (accessToken) {
      req = req.clone({ headers: req.headers.set('Authorization', `Bearer ${accessToken}`) });
    }

    return next.handle(req);
  }
}
