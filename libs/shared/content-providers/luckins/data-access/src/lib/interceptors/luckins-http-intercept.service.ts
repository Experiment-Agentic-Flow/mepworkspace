import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { switchMap, filter, take, map } from 'rxjs/operators';
import { catchError } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, throwError, combineLatest } from 'rxjs';
import { UKSettings } from '@hcworkspace/data-models/estimate-models';
import { SharedContentProvidersLuckinsDataAccessModule } from '../shared-content-providers-luckins-data-access.module';


@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpInterceptService implements HttpInterceptor {
  constructor(private ipAddressFacade: IpAddressFacade, private appSettingsFacade: ApplicationSettingsFacade) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return combineLatest([this.ipAddressFacade.userIpAddress$, this.appSettingsFacade.companySettings$]).pipe(
      take(1),
      filter(([currentIp, companySettings]) => !!currentIp && !!companySettings),
      map(([currentIp, companySettings]) => {
        let customerIdentifier = '';
        const settings = companySettings.regionSettings as UKSettings;
        if (settings && settings.luckinsIdentifier && settings.luckinsIdentifier.length > 0) {
            customerIdentifier = settings.luckinsIdentifier;
        }

        return request.clone({
          setHeaders: {
            Luckins: `CustomerIdentifier ${customerIdentifier} ClientIPAddress ${currentIp}`
          }
        });
      }),
      switchMap(luckinsRequest => {
        return next.handle(luckinsRequest).pipe(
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
