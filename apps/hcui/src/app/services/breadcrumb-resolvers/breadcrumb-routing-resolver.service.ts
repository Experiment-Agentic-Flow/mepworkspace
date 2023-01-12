import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { combineLatest } from 'rxjs';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProjectBreadcrumbResolver } from './project-breadcrumb.resolver';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbRoutingResolverService implements Resolve<any> {
  breadcrumbsData: BreadcrumbData[] = [];
  resolve(route: ActivatedRouteSnapshot): any {
    combineLatest([this.projectResolver.resolve(route), this.estimateNameBreadCrumb.resolve(route)]).subscribe(
      ([projectsBreadcrumb, estimateBreadcrumb]) => {
        this.breadcrumbsData = [];
        this.breadcrumbsData.push(...projectsBreadcrumb);

        if (estimateBreadcrumb) {
          this.breadcrumbsData.push(...estimateBreadcrumb);
        }

        if (route.data.routeTranslationKey) {
          let lastBreadcrumb: BreadcrumbData = {
            routeTranslationKey: route.data.routeTranslationKey,
          };

          this.breadcrumbsData.push(lastBreadcrumb);
        }
      }
    );

    return this.breadcrumbsData;
  }
  constructor(
    private projectResolver: ProjectBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver
  ) {}
}
