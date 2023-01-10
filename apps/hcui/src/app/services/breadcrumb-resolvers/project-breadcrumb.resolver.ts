import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { BreadcrumbData } from '../../../../../../libs/hcui/estimates/feature/src';
import { ProjectsFacade } from '../../../../../../libs/shared/platform/projects/data-access/src';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class ProjectBreadcrumbResolver implements Resolve<Observable<BreadcrumbData[]>> {
  breadcrumbsData: any[] = [];

  resolve(route: ActivatedRouteSnapshot): Observable<BreadcrumbData[]> {
    return this.projectFacade.selectedProject$.pipe(
      map((selectedProject) => {
        const projectBreadCrumb = {
          path: '/projects',
          routeTranslationKey: 'projects',
        };

        const projectNameBreadCrumb = {
          name: selectedProject.name,
          path: `${selectedProject.id}/estimates`,
        };

        return [projectBreadCrumb, projectNameBreadCrumb];
      })
    );
  }

  constructor(private projectFacade: ProjectsFacade) {}
}
