import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable, OnDestroy } from '@angular/core';
import { combineLatest, Subject } from 'rxjs';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProjectNameBreadcrumbResolver } from './project-name-breadcrumb.resolver';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbRoutingResolver implements Resolve<any>, OnDestroy {
  readonly unsubscribe$ = new Subject();
  breadcrumbsData: BreadcrumbData[] = [];

  constructor(
    private projectResolver: ProjectNameBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver
  ) {}

  resolve(route: ActivatedRouteSnapshot): BreadcrumbData[] {
    combineLatest([this.projectResolver.resolve(route), this.estimateNameBreadCrumb.resolve(route)])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([projectBreadcrumb, estimateBreadcrumb]) => {
        this.breadcrumbsData = [];
        this.breadcrumbsData.push(...projectBreadcrumb);

        if (estimateBreadcrumb) {
          this.breadcrumbsData.push(estimateBreadcrumb);
        }

        if (route.data.routeTranslationKey) {
          let lastBreadcrumb: BreadcrumbData = {
            routeTranslationKey: route.data.routeTranslationKey,
            path: route.routeConfig.path
          };

          this.breadcrumbsData.push(lastBreadcrumb);
        }
      });

    return this.breadcrumbsData;
  }
  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
