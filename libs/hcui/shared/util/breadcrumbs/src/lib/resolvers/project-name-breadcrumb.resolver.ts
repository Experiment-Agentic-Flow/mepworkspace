import { Inject, Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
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

  private projectsTranslated$: Observable<string>;

  constructor(@Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[], private stateService: BreadcrumbsStateService, private translocoService: TranslocoService) {
    this.projectsTranslated$ = this.translocoService.selectTranslate('projectsText', {}, scopes.find(x => x.scope === featureScopeName));
  };

  resolve() {
    const result$ = combineLatest([
      this.projectsTranslated$,
      this.stateService.selectedProject$
    ]).pipe(
      map(([projectTranslated, selectedProject]) => {
        let projectBreadCrumb: BreadcrumbData = {
          path: '/projects',
          name: projectTranslated,
        };

        let projectNameBreadCrumb: BreadcrumbData = {
          name: selectedProject.name,
          path: `${selectedProject.id}/estimates`,
        };

        return [projectBreadCrumb, projectNameBreadCrumb];
      }),
      take(1));

    return result$;
  }
}