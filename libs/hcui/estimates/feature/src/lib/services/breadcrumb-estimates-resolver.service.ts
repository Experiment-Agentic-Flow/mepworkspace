import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { BreadcrumbData } from '../models/breadcrumb-data';

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbEstimatesRoutingResolverService implements Resolve<any> {
  breadcrumbsData: BreadcrumbData[] = [];
  resolve(route: ActivatedRouteSnapshot): any {
    this.estimateStateService.selectedProject$.pipe(take(1)).subscribe((selectedProject) => {
      this.breadcrumbsData = [];
      const projectBreadCrumb = {
        name: null,
        path: '/projects',
        routeTranslationKey: 'projects',
      };
      const projectNameBreadCrumb = {
        name: selectedProject.name,
        path: `${selectedProject.id}/estimates`,
        routeTranslationKey: null,
      };
      this.breadcrumbsData.push(projectBreadCrumb, projectNameBreadCrumb);
    });

    return this.breadcrumbsData;
  }
  constructor(private estimateStateService: StateService) {}
}
