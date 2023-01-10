import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { ProjectsFacade } from '../../../../../libs/shared/platform/projects/data-access/src';

@Injectable({
  providedIn: 'root',
})
export class ProjectBreadcrumbResolver implements Resolve<any[]> {
  breadcrumbsData: any[] = [];
  
  resolve(route: ActivatedRouteSnapshot): any {
    return this.projectFacade.selectedProject$.subscribe(selectedProject => {
      const projectBreadCrumb = {
        path: '/projects',
        routeTranslationKey: 'projects',
      };

      const projectNameBreadCrumb = {
        name: selectedProject.name,
        path: `${selectedProject.id}/estimates`,
      };

      return [projectBreadCrumb, projectNameBreadCrumb];
    });
  }

  constructor(private projectFacade: ProjectsFacade) {
   
  }
}
