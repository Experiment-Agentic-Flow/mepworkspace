/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { from, Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { CacheService } from '@hcworkspace/teklamep/shared/cache-db';

@Injectable({
  providedIn: 'root',
})
export class CacheInterceptor implements HttpInterceptor {
  constructor(private readonly cacheService: CacheService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (
      req.url.includes('ProductClassifications') ||
      req.url.includes('Components?') ||
      req.url.includes('ComponentSearches') ||
      req.url.includes('ComponentViews?viewName')
    ) {
      let key = req.url + req.body;
      return from(this.cacheService.getItem(key)).pipe(
        switchMap((result) => {
          if (result) {
            return of(new HttpResponse({ body: result.responseBody }));
          }
          return next.handle(req).pipe(
            switchMap((event) => {
              if (event instanceof HttpResponse) {
                return from(
                  this.cacheService.addItem({
                    key: key,
                    responseBody: event.body,
                  })
                ).pipe(map((_) => event.clone()));
              }
              return of(event);
            })
          );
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
