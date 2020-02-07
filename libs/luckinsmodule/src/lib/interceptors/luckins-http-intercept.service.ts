import { switchMap, filter, take } from 'rxjs/operators';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { catchError } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, throwError, combineLatest } from 'rxjs';
import { CustomerFacade, UKSettings } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpInterceptService implements HttpInterceptor {
  constructor(private ipAddressFacade: IpAddressFacade, private customerFacade: CustomerFacade) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return combineLatest([this.ipAddressFacade.userIpAddress$, this.customerFacade.companySettings$]).pipe(
      take(1),
      filter(([currentIp, companySettings]) => currentIp != null && companySettings != null),
      switchMap(([currentIp, companySettings]) => {
        const regionSettings = companySettings.regionSettings as UKSettings;
        let customerIdentifier = '';
        if (regionSettings && regionSettings.luckinsIdentifier.length > 0) {
          customerIdentifier = regionSettings.luckinsIdentifier;
        }

        let finalRequest = request;
        finalRequest = request.clone({
          setHeaders: {
            Luckins: `CustomerIdentifier ${customerIdentifier} ClientIPAddress ${currentIp}`
          }
        });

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
      })
    );
  }
}
