import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { Observable, combineLatest, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DeletedProjectGuard {
  constructor(private projectsApi: ProjectsApi, private estimatesFacade: EstimatesFacade, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return combineLatest([this.projectsApi.deletedProjectsIds$, this.estimatesFacade.selectedEstimateProjectId$]).pipe(
      switchMap(([deletedProjectsIds, selectedEstimateProjectId]) => {
        return deletedProjectsIds.includes(selectedEstimateProjectId)
          ? this.buildTree(next.data?.deletedProjectGuard?.redirectTo)
          : of(true);
      })
    );
  }
}
