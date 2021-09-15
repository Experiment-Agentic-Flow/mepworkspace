import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class FeatureFlagGuard implements CanActivate, CanActivateChild {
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
      switchMap(featureFlagData => {
        if (featureFlagData[next.data?.featureFlagGuard?.name]) {
          return of(true);
        }

        // Else: redirect to default home path or a custom path
        let redirect = featureFlagData.TruEst_Projects ? 'projects' : 'estimates';
        const redirectTo = next.data?.featureFlagGuard?.redirectTo;
        const useDefaultRedirect = next.data?.featureFlagGuard?.useDefaultRedirect;
        if (useDefaultRedirect === false && redirectTo !== '') {
          redirect = redirectTo;
        }
        return this.buildTree(redirect);
      })
    );
  }
}
