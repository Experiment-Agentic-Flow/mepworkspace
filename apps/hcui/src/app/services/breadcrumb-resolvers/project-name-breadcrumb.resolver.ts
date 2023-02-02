import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { take } from 'rxjs/operators';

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
