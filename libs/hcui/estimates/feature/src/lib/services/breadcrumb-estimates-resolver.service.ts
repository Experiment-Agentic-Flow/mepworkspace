import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbEstimatesRoutingResolverService implements Resolve<any> {
  breadcrumbsData: BreadcrumbData[] = [];
  resolve(route: ActivatedRouteSnapshot): any {
    this.estimateStateService.selectedProject$.pipe(take(1)).subscribe((selectedProject) => {
      this.breadcrumbsData = [];
      const projectBreadCrumb = {
        path: '/projects',
        routeTranslationKey: 'projects',
      };
      const projectNameBreadCrumb = {
        name: selectedProject.name,
      };
      this.breadcrumbsData.push(projectBreadCrumb, projectNameBreadCrumb);
    });

    return this.breadcrumbsData;
  }
  constructor(private estimateStateService: StateService) {}
}
