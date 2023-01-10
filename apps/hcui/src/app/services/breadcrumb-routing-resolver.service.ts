import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { take } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { BreadcrumbData } from '@hcworkspace/hcui/estimates/feature';
import { ProjectBreadcrumbResolver } from './project-breadcrumb.resolver';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbRoutingResolverService implements Resolve<any> {
  breadcrumbsData: BreadcrumbData[] = [];
  resolve(route: ActivatedRouteSnapshot): any {
    combineLatest([this.projectResolver.resolve(route), this.estimateBreadCrumb.resolve(route)])
      .pipe(take(1))
      .subscribe(([selectedProjectBreadcrumb, selectedEstimateBreadcrumb]) => {
        this.breadcrumbsData = [];
        this.breadcrumbsData.push(...selectedProjectNameBreadcrumbs, ...selectedEstimateBreadcrumbs, route.data.routeTranslationKey);
      });

    return this.breadcrumbsData;
  }
  constructor(
    private projectResolver: ProjectBreadcrumbResolver, private estimateBreadCrumb: EstimateNameBreadcrumbResolver) {}
}
