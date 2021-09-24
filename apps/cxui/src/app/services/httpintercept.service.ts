import { LogsFacade } from '@hcworkspace/logger';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class HttpInterceptService implements HttpInterceptor {
  private token: string;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private translocoService: TranslocoService,
    private logsFacade: LogsFacade,
  ) {
    this.mepAuthenticateFacade.token$.pipe().subscribe((data) => {
      this.token = data;
    });
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    const skipIntercept = request.headers?.has("skipIntercept");
    const currentLang = this.translocoService.getActiveLang();
    const authToken = `Bearer ${this.token}`;

    if(skipIntercept){
      finalRequest = request.clone({ headers: request.headers.delete('skipIntercept','true') });
    }
    else if (this.token) {
      finalRequest = request.clone({
        setHeaders: {
          Authorization: authToken,
          'Accept-Language': currentLang,
        },
      });
    }

    return next.handle(finalRequest).pipe(
      catchError((err) => {
        if (!(err instanceof HttpErrorResponse && err.status === 401)) {
          if (!request.headers || !request.headers.has('No-Toast-On-Error')) {
            this.logsFacade.saveLog(err.message, 'error');
          }
        }
        return throwError(err);
      })
    );
  }
}
