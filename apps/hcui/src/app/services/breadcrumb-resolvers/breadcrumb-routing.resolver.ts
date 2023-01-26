import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProjectNameBreadcrumbResolver } from './project-name-breadcrumb.resolver';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbRoutingResolver implements Resolve<BreadcrumbData[]> {
  breadcrumbsData: BreadcrumbData[] = [];

  constructor(
    private projectResolver: ProjectNameBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver
  ) {}

  resolve(route: ActivatedRouteSnapshot): BreadcrumbData[] {
    let projectBreadcrumb = this.projectResolver.resolve();
    let estimateBreadcrumb = this.estimateNameBreadCrumb.resolve();

    this.breadcrumbsData = [];
    this.breadcrumbsData.push(...projectBreadcrumb, ...estimateBreadcrumb);

    if (route.data?.routeTranslationKey) {
      let lastBreadcrumb: BreadcrumbData = {
        routeTranslationKey: route.data.routeTranslationKey,
        path: route.routeConfig.path,
      };

      this.breadcrumbsData.push(lastBreadcrumb);
    }

    return this.breadcrumbsData;
  }
}
