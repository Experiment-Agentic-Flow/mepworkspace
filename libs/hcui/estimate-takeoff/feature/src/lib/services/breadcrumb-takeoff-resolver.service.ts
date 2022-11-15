import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { take } from 'rxjs/operators';
import { StateService } from '../../../../../estimates/feature/src/lib/application-services/state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { combineLatest } from 'rxjs';
import { BreadcrumbData } from '../../../../../estimates/feature/src/lib/models/breadcrumb-data';
import { _ACTION_TYPE_UNIQUENESS_CHECK } from '@ngrx/store/src/tokens';

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbTakeoffRoutingResolverService implements Resolve<any> {
  breadcrumbsData: BreadcrumbData[] = [];
  resolve(route: ActivatedRouteSnapshot): any {
    combineLatest([this.estimateStateService.selectedProject$, this.estimatesFacade.selectedEstimate$])
      .pipe(take(1))
      .subscribe(([selectedProject, selectedEstimate]) => {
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
        const estimatesBreadCrumb = {
          name: `${selectedEstimate.name}`,
          path: null,
          routeTranslationKey: null,
        };
        const takeoffBreadCrumb = {
          name: null,
          path: null,
          routeTranslationKey: 'takeoff',
        };
        this.breadcrumbsData.push(projectBreadCrumb, projectNameBreadCrumb, estimatesBreadCrumb, takeoffBreadCrumb);
      });

    return this.breadcrumbsData;
  }
  constructor(private estimateStateService: StateService, private estimatesFacade: HcuiEstimatesFacade) {}
}
