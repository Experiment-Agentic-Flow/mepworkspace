import { catchError } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { watch } from 'rxjs-watcher';

@Injectable({
  providedIn: 'root'
})
export class HttpluckinsinterceptService implements HttpInterceptor {
  isUKLicense = false;

  constructor(private licenseFacade: LicenseFacade) {
    this.licenseFacade.isUkLicenseFlag$.pipe(watch('feature flag')).subscribe(data => {
      this.isUKLicense = data;
    });
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;

    if (this.isUKLicense && request.url.indexOf("https://dev-services.trimbleplatform.ninja/luckinsservice") > -1) {
      finalRequest = request.clone({
        setHeaders: {
          Luckins: 'CustomerIdentifier 94940055004600E4989D000059DF01070007B70037AAD559 ClientIPAddress 10.0.75.1'
        }
      });
    }

    return next.handle(finalRequest).pipe(
      catchError(err => {
        let errorMessage = '';
        if (err.error instanceof ErrorEvent) {
          // client-side error
          errorMessage = `Error: ${err.error.message}`;
        } else {
          // server-side error
          errorMessage = `Error Code: ${err.status}\nMessage: ${err.message}`;
        }

        return throwError(err);
      })
    );
  }
}
