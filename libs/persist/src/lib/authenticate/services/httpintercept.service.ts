import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { LicenseFacade } from '../../+state/license/license.facade';
import { AuthFacade } from '../../+state/authenticate/auth.facade';
import { TrimbleLicense } from '@hcworkspace/meplicense';
import { TranslocoService } from '@ngneat/transloco';
import { PersistConfig } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class HttpinterceptService implements HttpInterceptor {
  private token: string;
  private license: TrimbleLicense;

  constructor(private licenseFacade: LicenseFacade, 
    private authFacade: AuthFacade, 
    private logsFacade: LogsFacade, 
    private translocoService: TranslocoService,
    private persistConfig: PersistConfig) {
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
  
    if (request.headers != null) {
      skipLicense = request.headers.has("skipLicense");
    }

    const currentLang = this.translocoService.getActiveLang();

    let authToken;
    if (request && request.url && request.url.startsWith(this.persistConfig.topazURI)){
      authToken = `Bearer ${this.token}`;
    }
    else{
      authToken = this.token;
    }

    if (this.license && this.token && !skipLicense) {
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
          this.logsFacade.saveLog(err.message, 'error');
        }
        return throwError(err);
      })
    )
  }
}
