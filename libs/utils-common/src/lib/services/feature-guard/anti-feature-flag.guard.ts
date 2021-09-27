import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
// This guard is designed to disallow a user from navigating to a route IF they have a provided feature flag.
// This is the opposite of the feature-flag guard, which can only allow access.
export class AntiFeatureFlagGuard implements CanActivate, CanActivateChild {
  constructor(private stateService: StateService, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.activateRoute(next);
  }

  canActivateChild(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.activateRoute(next);
  }

  activateRoute(next: ActivatedRouteSnapshot) {
    return this.stateService.featureFlagData$.pipe(
      switchMap((featureFlagData) => {
        if (featureFlagData[next.data?.antiFeatureFlagGuard?.name]) {
          let redirect = featureFlagData.TruEst_Projects ? 'projects' : 'estimates';
          const redirectTo = next.data.antiFeatureFlagGuard.redirectTo;
          const useDefaultRedirect = next.data.antiFeatureFlagGuard.useDefaultRedirect;
          if (useDefaultRedirect === false && redirectTo !== '') {
            redirect = redirectTo;
          }
          return this.buildTree(redirect);
        }

        return of(true);
      })
    );
  }
}
