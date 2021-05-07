import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { Injectable, Inject } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { TopazDataAccessConfig } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade, TrimbleLicense } from '@hcworkspace/shared/mep-license/data-access';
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
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private logsFacade: LogsFacade,
    private translocoService: TranslocoService
  ) {
    this.mepAuthenticateFacade.token$.pipe().subscribe((data) => {
      this.token = data;
    });

    this.licenseFacade.license$.pipe().subscribe((data) => {
      this.license = data;
    });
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
