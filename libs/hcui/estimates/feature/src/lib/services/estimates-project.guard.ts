import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { Observable, of } from 'rxjs';
import { switchMap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable()
export class EstimatesProjectGuard {
  constructor(private router: Router,
    private stateService: StateService,
    private licenseFacade: LicenseFacade) { }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.stateService.allUserProjects$.pipe(
      withLatestFrom(
        this.stateService.selectedProject$,
        this.licenseFacade.featureDevEstimatesLandingPage$
      ),
      switchMap(([allProjects, selectedProject, isEstimatesLandingPageEnabled]) => {
        const projectId = next.params?.projectId ?? selectedProject.id;

        if (projectId === NO_PROJECT) {
          return of(true);
        }

        if (isEstimatesLandingPageEnabled) {
          const canActivateRoute = allProjects.some(project => project.id === projectId) || selectedProject.access === 'NO_ACCESS';

          if (canActivateRoute) {
            return of(true);
          } else {
            return this.buildTree('');
          }
        } else {
          // Cannot access projects if user hasn't loaded projects
          if (!allProjects) {
            return this.buildTree('projects');
          }

          const selectedUserProject = allProjects.find((x) => x.id && x.id === projectId);

          return selectedUserProject === undefined ? this.buildTree('projects') : of(true);
        }
      }));
  }
}
