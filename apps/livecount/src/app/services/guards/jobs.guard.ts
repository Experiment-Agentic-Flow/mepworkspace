import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable()
export class JobsGuard {
  constructor(private estimatesFacade: EstimatesFacade, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.estimatesFacade.selectedEstimate$.pipe(
      switchMap((job) => {
        return job === undefined ? this.buildTree(next.data?.jobsGuard?.redirectTo) : of(true);
      })
    );
  }
}
