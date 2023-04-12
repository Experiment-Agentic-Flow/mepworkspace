import { Inject, Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { Observable, combineLatest } from 'rxjs';
import { map, take, } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class ProjectNameBreadcrumbResolver implements Resolve<BreadcrumbData[]> {

  private projectsTranslated$: Observable<string>;

  constructor(@Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[], private projectFacade: ProjectsFacade, private translocoService: TranslocoService) {
    this.projectsTranslated$ = this.translocoService.selectTranslate('projectsText', {}, scopes.find(x => x.scope === featureScopeName));
  };

  resolve() {
    let projectBreadCrumb: BreadcrumbData, projectNameBreadCrumb: BreadcrumbData;

    const result$ = combineLatest([
      this.projectsTranslated$,
      this.projectFacade.selectedProject$
    ]).pipe(
      map(([projectTranslated, selectedProject]) => {
        projectBreadCrumb = {
          path: '/projects',
          name: projectTranslated,
        };

        projectNameBreadCrumb = {
          name: selectedProject.name,
          path: `${selectedProject.id}/estimates`,
        };

        return [projectBreadCrumb, projectNameBreadCrumb];
      }),
      take(1));

    return result$;
  }
}