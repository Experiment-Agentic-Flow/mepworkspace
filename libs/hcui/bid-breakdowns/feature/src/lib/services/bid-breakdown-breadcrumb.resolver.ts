import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { MainPageBreadcrumbResolver, EstimateNameBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { featureScopeFactory } from '../transloco.scope';

const BID_BREAKDOWNS_PATH = '/bid-breakdowns';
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
  ]).pipe(
    map(([projectBreadcrumb, estimateBreadcrumb, bidBreakdownsLabel]) => {
      const selectedBidBreakdownDefinition = bidBreakdownFacade.selectedBidBreakdownDefinition();
      const breadcrumbData: BreadcrumbData[] = [
        ...projectBreadcrumb,
        ...estimateBreadcrumb,
        { name: bidBreakdownsLabel, path: BID_BREAKDOWNS_PATH },
      ];

      if (selectedBidBreakdownDefinition?.name) {
        breadcrumbData.push({ name: selectedBidBreakdownDefinition.name, parentUrl: BID_BREAKDOWNS_PATH });
      }

      return breadcrumbData;
    }),
    take(1)
  );
};
