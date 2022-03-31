import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class HomeGuard implements CanActivate {
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: HcuiEstimatesFacade,
    private router: Router
  ) {}

  private buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return combineLatest([
      this.mepAuthenticateFacade.isAuthenticated$,
      this.mepAuthenticateFacade.hasIdToken$,
      this.estimatesFacade.nextEstimate$,
    ]).pipe(
      switchMap(([isAuthenticated, hasIdToken, nextEstimate]) => {
        if (isAuthenticated) {
          //should navigate to jobs if is standalone browser app (hasIdToken)
          //or have to navigate to next estimate
          return hasIdToken || (!hasIdToken && nextEstimate)
            ? of(true)
            : this.buildTree(route.data.homeGuard.redirectTo);
        } else {
          return of(false);
        }
      })
    );
  }
}
