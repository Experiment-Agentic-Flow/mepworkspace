import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { EstimateNameBreadcrumbResolver } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectNameBreadcrumbResolver } from '@hcworkspace/shared/platform/projects/feature';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbRoutingResolver implements Resolve<BreadcrumbData[]> {
  breadcrumbsData: BreadcrumbData[] = [];

  constructor(
    private projectResolver: ProjectNameBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver
  ) { }

  resolve(route: ActivatedRouteSnapshot) {
    let projectBreadcrumb$ = this.projectResolver.resolve();
    let estimateBreadcrumb$ = this.estimateNameBreadCrumb.resolve();

    const result$ = combineLatest([
      projectBreadcrumb$,
      estimateBreadcrumb$
    ]).pipe(
      map(([projectBreadcrumb, estimateBreadcrumb]) => {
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
      }),
      take(1));

    return result$;
  }
}
