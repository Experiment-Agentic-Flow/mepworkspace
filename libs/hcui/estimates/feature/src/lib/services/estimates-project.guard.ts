import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { Observable, of } from 'rxjs';
import { switchMap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable()
export class EstimatesProjectGuard {
  constructor(private router: Router,
    private stateService: StateService,
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade) { }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.stateService.allUserProjects$.pipe(
      withLatestFrom(this.stateService.selectedProjectId$,
        this.estimatesFacade.allEstimatesInfo$,
        this.estimatesFacade.selectedEstimateId$,
        this.licenseFacade.featureDevEstimatesLandingPage$
      ),
      switchMap(([allProjects, selectedProjectId, allEstimatesInfo, selectedEstimateId, isEstimatesLandingPageEnabled]) => {
        const projectId = next.params?.projectId ?? selectedProjectId;

        if (projectId === NO_PROJECT) {
          return of(true);
        }

        if (isEstimatesLandingPageEnabled) {
          const selectedProject = projectId ? allProjects.find((x) => x.id && x.id === projectId) : undefined;
          const selectedEstimate = allEstimatesInfo.find((x) => x.id === selectedEstimateId);
          if (selectedProject || selectedEstimate) {
            return of(true);
          } else {
            return this.buildTree('');
          }
        } else {
          // Cannot access projects if user hasn't loaded projects
          if (!allProjects) {
            return this.buildTree('projects');
          }

          const selectedProject = projectId ? allProjects.find((x) => x.id && x.id === projectId) : undefined;

          return selectedProject === undefined ? this.buildTree('projects') : of(true);
        }
      }));
  }
}
