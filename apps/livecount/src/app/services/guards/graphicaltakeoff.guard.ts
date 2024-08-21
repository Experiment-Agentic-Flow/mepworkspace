import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';


@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffGuard {
  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private router: Router
  ) {}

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
    return this.featureFlagsApi.featureFlagData$.pipe(
      switchMap((featureFlagData) => {
        if (featureFlagData[next.data?.graphicalTakeoffGuard?.name]) {
          // redirect to quantity takeoff path
          let redirect = '';
          const redirectTo = next.data?.graphicalTakeoffGuard?.redirectTo;
          const useDefaultRedirect = next.data?.graphicalTakeoffGuard?.useDefaultRedirect;
          if (useDefaultRedirect === false && redirectTo !== '') {
            redirect = redirectTo;
          }
          return this.buildTree(redirect);
        }
        else{
          return of(true);
        }
      })
    );
  }
}