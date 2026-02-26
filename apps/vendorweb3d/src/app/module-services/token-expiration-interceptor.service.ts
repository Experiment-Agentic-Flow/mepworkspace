import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpSentEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable()
export class TokenExpirationInterceptorService implements HttpInterceptor {
  isLoggingOut = false;

  constructor(private readonly mepAuthenticateFacade: MepAuthenticateFacade) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<HttpSentEvent>> {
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
