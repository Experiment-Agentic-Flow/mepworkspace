import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';

@Injectable({
  providedIn: 'root',
})
export class HttpInterceptService implements HttpInterceptor {
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private translocoService: TranslocoService
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Azure Blob Storage API requires that no "Authorization" be present
    if (request.headers?.has('noAuthorization')) {
      request = request.clone({
        headers: request.headers.delete('noAuthorization').delete('Authorization'),
      });
      return next.handle(request);
    }

    const skipIntercept = request.headers?.has('skipIntercept');
    if (skipIntercept) {
      request = request.clone({ headers: request.headers.delete('skipIntercept', 'true') });
      return next.handle(request);
    }

    if (!request.headers?.has('Authorization')) {
      return this.mepAuthenticateFacade.token$.pipe(
        take(1),
        switchMap((token) => {
          const currentLang = this.translocoService.getActiveLang();
          if (token) {
            request = request.clone({
              setHeaders: {
                Authorization: `Bearer ${token}`,
                'Accept-Language': currentLang,
              },
            });
          }

          return next.handle(request);
        })
      );
    }

    return next.handle(request);
  }
}
