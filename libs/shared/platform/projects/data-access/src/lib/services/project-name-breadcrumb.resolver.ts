import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { take } from 'rxjs/operators';
import { ProjectsFacade } from '../+state/projects.facade';

@Injectable({
  providedIn: 'root',
})
export class ProjectNameBreadcrumbResolver implements Resolve<BreadcrumbData[]> {
  constructor(private projectFacade: ProjectsFacade) {}

  resolve(): BreadcrumbData[] {
    let projectBreadCrumb: BreadcrumbData, projectNameBreadCrumb: BreadcrumbData;
    this.projectFacade.selectedProject$.pipe(take(1)).subscribe((selectedProject) => {
      projectBreadCrumb = {
        path: '/projects',
        routeTranslationKey: 'projects',
      };

      projectNameBreadCrumb = {
        name: selectedProject.name,
        path: `${selectedProject.id}/estimates`,
      };
    });
    return [projectBreadCrumb, projectNameBreadCrumb];
  }
}
