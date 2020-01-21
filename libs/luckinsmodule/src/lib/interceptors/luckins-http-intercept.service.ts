import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { catchError, take } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpInterceptService implements HttpInterceptor {
  private currentIp: string;
  constructor(private ipAddressFacade: IpAddressFacade) {
    this.ipAddressFacade.userIpAddress$.pipe(take(1)).subscribe((ip: string) => (this.currentIp = ip));
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    //TODO: change the identifier in the region-selection component also
    finalRequest = request.clone({
      setHeaders: {
        Luckins: `CustomerIdentifier 94940055004600E4989D000059DF01070007B70037AAD559 ClientIPAddress ${this.currentIp}`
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
