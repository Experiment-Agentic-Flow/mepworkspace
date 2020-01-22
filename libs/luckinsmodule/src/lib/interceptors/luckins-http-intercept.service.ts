import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { catchError, take, map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { CustomerFacade, UKSettings } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpInterceptService implements HttpInterceptor {
  private currentIp: string;
  private customerIdentifier: string;

  constructor(private ipAddressFacade: IpAddressFacade, private customerFacade: CustomerFacade) {
    this.ipAddressFacade.userIpAddress$.pipe(take(1)).subscribe((ip: string) => (this.currentIp = ip));
    this.customerFacade.companySettings$.pipe(take(1)).subscribe(companySettings => {
      let regionSettings = companySettings.regionSettings as UKSettings;
      if (regionSettings && regionSettings.luckinsIdentifier.length > 0) {
        this.customerIdentifier = regionSettings.luckinsIdentifier;
      } else {
        //Luckins identifier used for customers creation
        this.customerIdentifier = '8C8C00B400A10047B0110000563E01070190160053C64956';
      }
    });
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    finalRequest = request.clone({
      setHeaders: {
        Luckins: `CustomerIdentifier ${this.customerIdentifier} ClientIPAddress ${this.currentIp}`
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
  }
}
