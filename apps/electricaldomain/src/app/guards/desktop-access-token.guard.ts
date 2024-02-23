import { Injectable } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable({
  providedIn: 'root',
})
// This guard is used to prevent the user from accessing the home page without an accessToken (common use case when manually testing)
export class DesktopAccessTokenGuard  {
  public window = window;
  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private router: Router) {}

  buildTree(): Observable<UrlTree> {
    const url = 'login';
    const tree: UrlTree = this.router.parseUrl(url);
    localStorage.setItem('returnUrl', this.window.location.pathname + this.window.location.search);
    return of(tree);
  }

  canActivate(): Observable<boolean | UrlTree> {
    return this.mepAuthenticateFacade.sessionToken$.pipe(
      switchMap((sessionToken: SessionToken | null) => {
        if (sessionToken) {
          // If the session token is already set, it means the home page can be accessed. The token will be used directly in any API calls.
          // A new token can be set from /login url or from the desktop client through the event calls. If the token is expired, it is not the
          // responsibility of this app to refresh it.
          return of(true);
        } else {
          // No token is available, the user will be redirected to the login page for a manual login
          return this.buildTree();
        }
      })
    );
  }
}