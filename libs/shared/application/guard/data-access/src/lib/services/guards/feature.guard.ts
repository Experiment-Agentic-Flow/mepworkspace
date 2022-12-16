import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, Router, UrlTree } from '@angular/router';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class FeatureGuard implements CanActivate, CanActivateChild {
  constructor(private licenseFacade: LicenseFacade, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.activateRoute(route);
  }
  canActivateChild(childRoute: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.activateRoute(childRoute);
  }

  private activateRoute(next: ActivatedRouteSnapshot) {
    return this.licenseFacade.license$.pipe(
      switchMap((license) => {
        if (license.features.indexOf(next.data?.featureGuard?.name) > -1) {
          return of(true);
        }

        // Else: redirect to default home path or a custom path
        let redirect = 'projects';
        const redirectTo = next.data?.featureGuard?.redirectTo;
        const useDefaultRedirect = next.data?.featureGuard?.useDefaultRedirect;
        if (useDefaultRedirect === false && redirectTo !== '') {
          redirect = redirectTo;
        }
        return this.buildTree(redirect);
      })
    );
  }

  private buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
