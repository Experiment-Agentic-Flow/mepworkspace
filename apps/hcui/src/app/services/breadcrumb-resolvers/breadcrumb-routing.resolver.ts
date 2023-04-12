import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Injectable, Inject } from '@angular/core';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { EstimateNameBreadcrumbResolver } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectNameBreadcrumbResolver } from '@hcworkspace/shared/platform/projects/feature';
import { combineLatest } from 'rxjs';
import { map, switchMapTo, take } from 'rxjs/operators';
import { TRANSLOCO_SCOPE, ProviderScope, TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbRoutingResolver implements Resolve<BreadcrumbData[]> {
  breadcrumbsData: BreadcrumbData[] = [];
  private scopes: ProviderScope[];

  constructor(
    private projectResolver: ProjectNameBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.scopes = scopes;
  }

  resolve(route: ActivatedRouteSnapshot) {
    const result$ = combineLatest([
      this.projectResolver.resolve(),
      this.estimateNameBreadCrumb.resolve(),
    ]).pipe(
      map(([projectBreadcrumb, estimateBreadcrumb]) => {
        this.breadcrumbsData = [];
        this.breadcrumbsData.push(...projectBreadcrumb, ...estimateBreadcrumb);
      }),
      switchMapTo(
        this.translocoService.selectTranslate(route.data?.routeTranslationKey, {}, this.scopes.find(x => x.scope === route.data?.breadcrumbScopeName))
      ),
      map(value => {
        let lastBreadcrumb: BreadcrumbData = {
          name: value,
          path: route.routeConfig.path,
        };

        this.breadcrumbsData.push(lastBreadcrumb);
        return this.breadcrumbsData;
      })
    );

    return result$;
  }
}
