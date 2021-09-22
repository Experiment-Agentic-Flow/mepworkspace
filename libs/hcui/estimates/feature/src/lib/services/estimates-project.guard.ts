import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../..';

@Injectable()
export class EstimatesProjectGuard implements CanActivate {
  constructor(private estimatesFacade: EstimatesFacade, private router: Router, private stateService: StateService) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.stateService.allUserProjects$.pipe(
      switchMap((allProjects) => {
        const projectId = next.params?.projectId;

        // Cannot access projects if user hasn't loaded projects
        if (!allProjects) {
          return this.buildTree('projects');
        }

        const selectedProject = projectId ? allProjects.find((x) => x.id && x.id === projectId) : undefined;

        return selectedProject === undefined ? this.buildTree('projects') : of(true);
      })
    );
  }
}
