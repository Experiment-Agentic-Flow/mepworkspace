import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { catchError } from 'rxjs/operators';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';

@Injectable({
  providedIn: 'root',
})
export class HttpInterceptService implements HttpInterceptor {
  private token: string;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private translocoService: TranslocoService,
  ) {
    this.mepAuthenticateFacade.token$.pipe().subscribe((data) => {
      this.token = data;
    });
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    const skipIntercept = request.headers?.has('skipIntercept');
    // Azure Blob Storage API requires that no "Authorization" be present
    const noAuthorization = request.headers?.has('noAuthorization');
    const currentLang = this.translocoService.getActiveLang();
    const authToken = `Bearer ${this.token}`;

    if (noAuthorization) {
      finalRequest = request.clone({ headers: request.headers.delete('noAuthorization').delete('Authorization') });
    } else if (skipIntercept) {
      finalRequest = request.clone({ headers: request.headers.delete('skipIntercept', 'true') });
    } else if (this.token) {
      finalRequest = request.clone({
        setHeaders: {
          Authorization: authToken,
          'Accept-Language': currentLang,
        },
      });
    }

    return next.handle(finalRequest).pipe(
      catchError((err) => {
        return throwError(err);
      })
    );
  }
}
