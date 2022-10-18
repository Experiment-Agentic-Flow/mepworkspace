import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ROUTE_PATHS } from '../../app.constants';

@Injectable({
  providedIn: 'root',
})
export class CustomerSelectionGuard implements CanActivate {
  constructor(
    private estimatesFacade: EstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router
  ) {}

  canActivate(): Observable<boolean | UrlTree> {
    return combineLatest([this.mepAuthenticateFacade.hasIdToken$, this.estimatesFacade.nextEstimate$]).pipe(
      switchMap(([hasIdToken, nextEstimate]) => {
        if (!hasIdToken && !nextEstimate) {
          // If id token is not set, then user is from a desktop app
          // and if next estimate is not set, they must await a "setJobActive" message to set the next estimate.
          return this.buildTree(`${ROUTE_PATHS.SET_JOB}/`);
        }

        return of(true);
      })
    );
  }

  private buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
