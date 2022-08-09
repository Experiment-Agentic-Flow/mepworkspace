/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class CacheInterceptor implements HttpInterceptor {
  constructor() {}
  private cache: { [key: string]: HttpResponse<any> } = {};

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (req.url.includes('ComponentViews?viewName')) {
      const viewName = req.url.slice(req.url.indexOf('=') + 1);
      const cachedResponse = this.cache[viewName];
      if (cachedResponse) {
        return of(cachedResponse.clone());
      }

      return next.handle(req).pipe(
        map((event) => {
          if (event instanceof HttpResponse) {
            this.cache[viewName] = event.clone();
          }
          return event;
        })
      );
    } else if (req.url.includes('trimbleplatform')) {
      const clonedReq = req.clone({
        setHeaders: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '-1',
        },
      });
      return next.handle(clonedReq);
    }
    return next.handle(req);
  }
}
