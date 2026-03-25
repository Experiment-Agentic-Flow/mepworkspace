import { Inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { Observable, combineLatest } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

@Injectable({
  providedIn: 'root',
})
export class MainPageBreadcrumbResolver {
  private projectsTranslated$: Observable<string[]>;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private projectsApi: ProjectsApi,
    private translocoService: TranslocoService
  ) {
    this.projectsTranslated$ = this.translocoService.selectTranslate(
      ['projectsText', 'allEstimatesText', 'notInvitedToProjectText'],
      {},
      scopes.find((x) => x.scope === featureScopeName)
    );
  }

  resolve(route: ActivatedRouteSnapshot) {
    const result$ = combineLatest([
      this.projectsTranslated$,
      this.projectsApi.selectedProject$,
      this.projectsApi.allUserProjects$,
    ]).pipe(
      filter(
        ([projectTranslated, selectedProject, allUserProjects]) =>
          !!projectTranslated && !!selectedProject && !!allUserProjects
      ),
      map(([projectTranslated, selectedProject, allUserProjects]) => {
        const projectsText = projectTranslated[0];
        const allEstimatesText = projectTranslated[1];
        const notInvitedToProjectText = projectTranslated[2];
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
