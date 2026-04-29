import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn, Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { MainPageBreadcrumbResolver, EstimateNameBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { featureScopeFactory } from '../transloco.scope';
import { BID_BREAKDOWN_ROUTE_PATHS } from '../util/bid-breakdown-route-paths';

const ROUTE_TRANSLATION_KEY = 'bidBreakdowns';

export const bidBreakdownBreadcrumbResolver: ResolveFn<BreadcrumbData[]> = (route: ActivatedRouteSnapshot) => {
  const projectResolver = inject(MainPageBreadcrumbResolver);
  const estimateNameBreadCrumb = inject(EstimateNameBreadcrumbResolver);
  const translocoService = inject(TranslocoService);
  const bidBreakdownFacade = inject(BidBreakdownFacade);

  return combineLatest([
    projectResolver.resolve(route),
    estimateNameBreadCrumb.resolve(),
    translocoService.selectTranslate(ROUTE_TRANSLATION_KEY, {}, featureScopeFactory()),
    translocoService.selectTranslate('export.report', {}, featureScopeFactory()),
  ]).pipe(
    map(([projectBreadcrumb, estimateBreadcrumb, bidBreakdownsLabel, reportLabel]) => {
      const selectedBidBreakdownDefinition = bidBreakdownFacade.selectedBidBreakdownDefinition();
      const breadcrumbData: BreadcrumbData[] = [
        ...projectBreadcrumb,
        ...estimateBreadcrumb,
        { name: bidBreakdownsLabel, path: BID_BREAKDOWN_ROUTE_PATHS.LIST },
      ];

      if (route.routeConfig?.path === BID_BREAKDOWN_ROUTE_PATHS.VIEW && selectedBidBreakdownDefinition?.name) {
        breadcrumbData.push({ name: selectedBidBreakdownDefinition.name });
      }

      if (route.routeConfig?.path === BID_BREAKDOWN_ROUTE_PATHS.REPORT) {
        breadcrumbData.push({ name: selectedBidBreakdownDefinition.name, parentUrl: BID_BREAKDOWN_ROUTE_PATHS.VIEW });
        breadcrumbData.push({ name: reportLabel });
      }

      return breadcrumbData;
    }),
    take(1)
  );
};
