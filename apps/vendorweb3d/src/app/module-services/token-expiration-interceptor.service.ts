import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable()
export class TokenExpirationInterceptorService implements HttpInterceptor {
  isLoggingOut = false;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return this.mepAuthenticateFacade.sessionToken$.pipe(
      take(1),
      switchMap((token: SessionToken) => {
        if (token && this.isTokenExpired(token) && !this.isLoggingOut) {
          this.isLoggingOut = true;
          this.mepAuthenticateFacade.logout();
        }

        return next.handle(req);
      })
    );
  }

  isTokenExpired(token: SessionToken): boolean {
    const now = new Date().getTime();
    const tokenExpirationTime = new Date(token.expires).getTime();

    return now > tokenExpirationTime;
  }
}
