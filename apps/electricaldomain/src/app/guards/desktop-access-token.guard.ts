import { Injectable } from '@angular/core';
import { ActivatedRoute, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { Observable, of, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ElectricalDomainAuthService,
  accessModeAuthentication,
  accessModeExternal,
} from 'libs/electricaldomain/common/data-access/src/lib/auth.services';
import {
  accessTokenConstant,
  externalAuthenticationConstant,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ExternalRoutingService } from 'libs/electricaldomain/common/data-access/src/lib/services/external-routing-service';

@Injectable({
  providedIn: 'root',
})
// This guard is used to prevent the user from accessing the home page without an accessToken (common use case when manually testing)
export class DesktopAccessTokenGuard {
  public window = window;
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private authService: ElectricalDomainAuthService,
    private externalRoutingService: ExternalRoutingService
  ) {}

  buildTree(): Observable<UrlTree> {
    const url = 'login';
    const tree: UrlTree = this.router.parseUrl(url);
    localStorage.setItem('returnUrl', this.window.location.pathname + this.window.location.search);
    return of(tree);
  }

  private updateAuthMode(route: ActivatedRouteSnapshot): void {
    let accessToken = route.queryParams[accessTokenConstant];
    let externalMode = route.queryParams[externalAuthenticationConstant];

    if (accessToken != null && accessToken != '') {
      this.authService.setQueryParameterMode(accessToken);
    } else if (externalMode === 'true') {
      this.authService.setExternalMode();
      this.externalRoutingService.subscribeToExternalRouting();
    }
  }

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    this.updateAuthMode(route);
    let accessMode = this.authService.getAccessMode();
    if (accessMode === accessModeAuthentication) {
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
    } else if (accessMode === accessModeExternal) {
      return from(this.ensureHasExternalAccessToken());
    } else {
      return of(true);
    }
  }

  private async ensureHasExternalAccessToken(): Promise<boolean> {
    let token = this.authService.getAccessToken();
    const startTime = Date.now();
    while (
      token === null &&
      this.authService.getAccessMode() === accessModeExternal &&
      Date.now() - startTime < 30000
    ) {
      this.authService.requestExternalAccessToken();
      await new Promise((resolve) => setTimeout(resolve, 1000));
      token = this.authService.getAccessToken();
    }
    return token !== null;
  }
}
