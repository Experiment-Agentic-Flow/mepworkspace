import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { take } from 'rxjs/operators';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { combineLatest } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { BreadcrumbData } from '@hcworkspace/hcui/estimates/feature';

@Injectable({
  providedIn: 'root'
})
export class BreadcrumbSummaryPricingRoutingResolverService implements Resolve<any> {
  breadcrumbsData: BreadcrumbData[] = [];
  resolve(route: ActivatedRouteSnapshot): any {
    combineLatest([this.stateService.selectedProject$, this.estimatesFacade.selectedEstimate$])
      .pipe(take(1))
      .subscribe(([selectedProject, selectedEstimate]) => {
        this.breadcrumbsData = [];
        const projectBreadCrumb = {
          path: '/projects',
          routeTranslationKey: 'projects',
        };
        const projectNameBreadCrumb = {
          name: selectedProject.name,
          path: `${selectedProject.id}/estimates`,
        };
        const estimateBreadCrumb = {
          name: `${selectedEstimate.name}`,
          path: 'estimate-takeoff/audit-trail',
        };
        const summaryBreadCrumb = {
          routeTranslationKey: 'summary',
          path: 'summary',
        };
        const pickSuppliersBreadCrumb = {
          routeTranslationKey: 'pickSuppliers',
        };
        this.breadcrumbsData.push(projectBreadCrumb, projectNameBreadCrumb, estimateBreadCrumb, summaryBreadCrumb, pickSuppliersBreadCrumb);
      });

    return this.breadcrumbsData;
  }
  constructor(private stateService: StateService, private estimatesFacade: HcuiEstimatesFacade) {}
}

