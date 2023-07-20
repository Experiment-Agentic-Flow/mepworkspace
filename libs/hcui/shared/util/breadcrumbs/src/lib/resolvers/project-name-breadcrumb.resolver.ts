import { Project } from './../../../../../../../sxui/orders/model/src/lib/models/sync-order/project.model';
import { ProjectIdGuard } from '@hcworkspace/shared/hvac/standards/data-access';
import { Inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { Observable, combineLatest } from 'rxjs';
import { map, take, } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { BreadcrumbsStateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class ProjectNameBreadcrumbResolver implements Resolve<BreadcrumbData[]> {

  private projectsTranslated$: Observable<string[]>;

  constructor(@Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[], private stateService: BreadcrumbsStateService, private translocoService: TranslocoService) {
    this.projectsTranslated$ = this.translocoService.selectTranslate(['projectsText', 'noProjectText'], {}, scopes.find(x => x.scope === featureScopeName));
  };

  resolve( route: ActivatedRouteSnapshot) {
    const result$ = combineLatest([
      this.projectsTranslated$,
      this.stateService.selectedProject$,
      this.stateService.allUserProjects$
    ]).pipe(
      map(([projectTranslated, selectedProject, allUserProjects]) => {
        const projectsText = projectTranslated[0];
        const noProjectText = projectTranslated[1];
        let projectBreadCrumb: BreadcrumbData = {
          path: '/projects',
          name: projectsText,
        };

        const id=route.params.projectId;
        if(id)
        {
          selectedProject=allUserProjects.find((pr)=>pr.id===id);
        }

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
