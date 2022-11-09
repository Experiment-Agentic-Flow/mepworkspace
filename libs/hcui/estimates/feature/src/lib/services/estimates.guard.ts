import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Observable, of } from 'rxjs';
import { switchMap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class EstimatesGuard implements CanActivate {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private router: Router
  ) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.estimatesFacade.selectedEstimate$.pipe(
      withLatestFrom(this.projectsFacade.selectedProjectId$),
      switchMap(([estimate, projectId]) => {
        if (projectId) {
          return estimate === undefined
            ? this.buildTree(`${next.data?.estimatesGuard?.redirectTo}/${projectId}`)
            : of(true);
        }
        return estimate === undefined ? this.buildTree(next.data?.estimatesGuard?.redirectTo) : of(true);
      })
    );
  }
}
