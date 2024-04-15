import { Inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { Observable, combineLatest } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { BreadcrumbsStateService } from '../application-services/state.service';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';

@Injectable({
  providedIn: 'root',
})
export class MainPageBreadcrumbResolver {
  private projectsTranslated$: Observable<string[]>;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private stateService: BreadcrumbsStateService,
    private translocoService: TranslocoService
  ) {
    this.projectsTranslated$ = this.translocoService.selectTranslate(
      ['projectsText', 'noProjectText', 'allEstimatesText', 'notInvitedToProjectText'],
      {},
      scopes.find((x) => x.scope === featureScopeName)
    );
  }

  resolve(route: ActivatedRouteSnapshot) {
    const result$ = combineLatest([
      this.projectsTranslated$,
      this.stateService.selectedProject$,
      this.stateService.allUserProjects$,
      this.stateService.isEstimatesLandingPageEnabled$,
    ]).pipe(
      filter(
        ([projectTranslated, selectedProject, allUserProjects]) =>
          !!projectTranslated && !!selectedProject && !!allUserProjects
      ),
      map(([projectTranslated, selectedProject, allUserProjects, isEstimatesLandingPageEnabled]) => {
        const projectsText = projectTranslated[0];
        const noProjectText = projectTranslated[1];
        const allEstimatesText = projectTranslated[2];
        const notInvitedToProjectText = projectTranslated[3];
        let projectBreadCrumb: BreadcrumbData = {
          path: '/projects',
          name: projectsText,
        };
        let selectedProjectId = selectedProject.id;

        const id = route.params.projectId;
        if (id) {
          selectedProject = allUserProjects.find((pr) => pr.id === id);
          selectedProjectId = id;
        }

        if (selectedProjectId && selectedProjectId != NO_PROJECT) {
          const projectName = allUserProjects.some((pr) => pr.id === selectedProjectId)
            ? selectedProject.name
            : notInvitedToProjectText;

          let projectNameBreadCrumb: BreadcrumbData = {
            name: projectName,
            path: `${selectedProjectId}/estimates`,
          };

          return [projectBreadCrumb, projectNameBreadCrumb];
        } else {
          //TODO: Remove with the 'TruEst_DEV_EstimatesLandingPage' FF
          if (!isEstimatesLandingPageEnabled) {
            let projectNameBreadCrumb: BreadcrumbData = {
              name: noProjectText,
              path: 'noproject/estimates',
            };

            return [projectBreadCrumb, projectNameBreadCrumb];
          }

          let allEstimatesBreadCrumb: BreadcrumbData = {
            path: '/all-estimates',
            name: allEstimatesText,
          };

          return [allEstimatesBreadCrumb];
        }
      }),
      take(1)
    );

    return result$;
  }
}
