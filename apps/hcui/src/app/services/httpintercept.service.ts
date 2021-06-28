import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { Injectable, Inject } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { TopazDataAccessConfig } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/mep-license/data-access';
import { WbsConfig } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({
  providedIn: 'root',
})
export class HttpinterceptService implements HttpInterceptor {
  private token: string;
  private license: TrimbleLicense;

  constructor(
    @Inject(TopazDataAccessConfig) private topazConfig: TopazDataAccessConfig,
    @Inject(WbsConfig) private wbsConfig: WbsConfig,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private logsFacade: LogsFacade,
    private translocoService: TranslocoService
  ) {
    this.mepAuthenticateFacade.token$.pipe().subscribe((data) => {
      this.token = data;
    });

    // NOTE: 
    // The below licence data is used for the x-licenseid header and when present the license is verified by the authorization middleware 
    // by making a call to the license service.
    
    // Recent changes made for TID V4 means we must renew our access token every hour, the existing licence is still in some way associated
    // with the old access token and currently causes the validation of the licence to fail, however the authorization token is valid and accepted.

    // By removing the licence header we are still able to authorize with our services but we no longer validate the current licence on each request.
    // The impact is we now only verify the users license when we login. If we wish to verify more often / as before on every request then the
    // issue with the middleware will need to be resolved or we will need to implement an alternative solution.

    // this.licenseFacade.license$.pipe().subscribe((data) => {
    //   // this.license = data;
    // });
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    let skipLicense = false;
    let skipIntercept = false;

    if (request.headers != null) {
      skipLicense = request.headers.has('skipLicense');
      skipIntercept = request.headers.has("skipIntercept");
    }

    const currentLang = this.translocoService.getActiveLang();
    const isConnectRequest = request.url.startsWith(this.wbsConfig.organizerURI) || request.url.startsWith(this.wbsConfig.connectEcomURI);

    let authToken;
    if (request && request.url && ((this.topazConfig.topazURI.length > 0 && request.url.startsWith(this.topazConfig.topazURI)) || isConnectRequest)) {
      authToken = `Bearer ${this.token}`;
    } else {
      authToken = this.token;
    }

    if(skipIntercept){
      finalRequest = request.clone({ headers: request.headers.delete('skipIntercept','true') });
    }
    // Raised HON-9862 sorrounding the removal of the license header on each request.
    // We can deal with the below and any other code cleanup as part of that ticket.
    else if (this.license && this.token && !skipLicense && !isConnectRequest) {
      finalRequest = request.clone({
        setHeaders: {
          Authorization: authToken,
          'x-licenseid': this.license.id,
          'Accept-Language': currentLang,
        },
      });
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
