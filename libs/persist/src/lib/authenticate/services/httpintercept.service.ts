import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { Injectable, Inject } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { LicenseFacade } from '../../+state/license/license.facade';
import { AuthFacade } from '../../+state/authenticate/auth.facade';
import { TrimbleLicense } from '@hcworkspace/meplicense';
import { TranslocoService } from '@ngneat/transloco';
import { TopazDataAccessConfig } from '@hcworkspace/shared/content-providers/topaz/data-access';

@Injectable({
  providedIn: 'root'
})
export class HttpinterceptService implements HttpInterceptor {
  private token: string;
  private license: TrimbleLicense;

  constructor(
    @Inject(TopazDataAccessConfig) private env: TopazDataAccessConfig,
    private licenseFacade: LicenseFacade, 
    private authFacade: AuthFacade, 
    private logsFacade: LogsFacade, 
    private translocoService: TranslocoService) {
    this.authFacade.token$.pipe(
    ).subscribe(data => {
      this.token = data;
    });

    this.licenseFacade.license$.pipe(
    ).subscribe(data => {
      this.license = data;
    })
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    let skipLicense = false;
    let skipIntercept = false;
  
    if (request.headers != null) {
      skipLicense = request.headers.has("skipLicense");
    }

    if(request.headers != null) {
      skipIntercept = request.headers.has("skip-intercept");
    }

    const currentLang = this.translocoService.getActiveLang();

    let authToken;
    if (this.env.topazURI.length > 0 && request && request.url && request.url.startsWith(this.env.topazURI)){
      authToken = `Bearer ${this.token}`;
    }
    else{
      authToken = this.token;
    }
    if(skipIntercept){
      finalRequest = request.clone({ headers: request.headers.delete('skip-intercept','true') });
    }
    else if (this.license && this.token && !skipLicense) {
      finalRequest = request.clone({
        setHeaders: {
          'Authorization': authToken,
          'x-licenseid': this.license.id,
          'Accept-Language': currentLang
        },
      });
    }
    else if (this.token) {
      finalRequest = request.clone({
        setHeaders: {
          'Authorization': authToken,
          'Accept-Language': currentLang
        },
      });
    }

    return next.handle(finalRequest).pipe(
      catchError(err => {
        if (!(err instanceof HttpErrorResponse && err.status === 401)) {
          if (!request.headers || !request.headers.has('No-Toast-On-Error')) {
            this.logsFacade.saveLog(err.message, 'error');
          }
        }
        return throwError(err);
      })
    )
  }
}
