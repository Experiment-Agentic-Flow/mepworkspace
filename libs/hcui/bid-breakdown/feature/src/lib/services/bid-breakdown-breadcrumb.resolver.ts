import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot } from "@angular/router";
import { BidBreakdownFacade } from "@hcworkspace/hcui/bid-breakdown/data-access";
import { BreadcrumbData } from "@hcworkspace/hcui/shared/ui";
import { EstimateNameBreadcrumbResolver, MainPageBreadcrumbResolver } from "@hcworkspace/hcui/shared/util/breadcrumbs";
import { TranslocoService } from "@jsverse/transloco";
import { combineLatest } from "rxjs";
import { map, take } from "rxjs/operators";

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownBreadcrumbResolver {
  constructor(
    private projectResolver: MainPageBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver,
    private translocoService: TranslocoService,
    private bidBreakdownFacade: BidBreakdownFacade
  ) { }

  resolve(route: ActivatedRouteSnapshot) {
    const result$ = combineLatest([
      this.projectResolver.resolve(route),
      this.estimateNameBreadCrumb.resolve(),
    ]).pipe(
      take(1),
      map(([projectBreadcrumb, estimateBreadcrumb]) => {
        const breadcrumbsData: BreadcrumbData[] = [];
        breadcrumbsData.push(...projectBreadcrumb, ...estimateBreadcrumb);
        const bidBreakdownName = this.translocoService.translate('bidBreakdownFeature.bidBreakdown');
        switch (route?.routeConfig.path) {
          case 'bid-breakdowns':
            breadcrumbsData.push({
              name: bidBreakdownName,
              path: undefined,
              parentUrl: undefined
            });
            break;
          case 'bid-breakdown-view': {
            breadcrumbsData.push({
              name: bidBreakdownName,
              path: 'bid-breakdowns',
              parentUrl: '/bid-breakdowns'
            });
            breadcrumbsData.push({
              name: this.bidBreakdownFacade.selectedBidBreakdown()?.name,
              path: undefined,
              parentUrl: undefined
            });
            break;
          }
        }

        return breadcrumbsData;
      })
    );
    return result$;
  }
}
