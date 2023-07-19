import { Inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { Observable, combineLatest } from 'rxjs';
import { map, take, } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { BreadcrumbsStateService } from '../application-services/state.service';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

@Injectable({
  providedIn: 'root',
})
export class ProjectNameBreadcrumbResolver implements Resolve<BreadcrumbData[]> {

  private projectsTranslated$: Observable<string[]>;

  constructor(@Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[], private stateService: BreadcrumbsStateService, private translocoService: TranslocoService, private projectsFacade: ProjectsFacade) {
    this.projectsTranslated$ = this.translocoService.selectTranslate(['projectsText', 'noProjectText'], {}, scopes.find(x => x.scope === featureScopeName));
  };

  resolve( route: ActivatedRouteSnapshot) {
  const id=route.params.projectId

  if(id)
  {
  this.projectsFacade.selectProject(id);
  }

    const result$ = combineLatest([
      this.projectsTranslated$,
      this.stateService.selectedProject$,
    ]).pipe(
      map(([projectTranslated, selectedProject]) => {
        const projectsText = projectTranslated[0];
        const noProjectText = projectTranslated[1];
        let projectBreadCrumb: BreadcrumbData = {
          path: '/projects',
          name: projectsText,
        };

        let projectNameBreadCrumb: BreadcrumbData = {
          name: selectedProject && selectedProject.id ? selectedProject.name : noProjectText,
          path: selectedProject && selectedProject.id ? `${selectedProject.id}/estimates` : 'noproject/estimates',
        };

        return [projectBreadCrumb, projectNameBreadCrumb];
      }),
      take(1));

    return result$;
  }
}
