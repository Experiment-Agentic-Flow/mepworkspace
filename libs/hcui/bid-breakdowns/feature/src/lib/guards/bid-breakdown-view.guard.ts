import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BID_BREAKDOWN_ROUTE_PATHS } from '../util/bid-breakdown-route-paths';

export const BidBreakdownViewGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const facade = inject(BidBreakdownFacade);
  const router = inject(Router);

  const redirectTo: string = route.data?.bidBreakdownGuard?.redirectTo ?? BID_BREAKDOWN_ROUTE_PATHS.LIST;

  return facade.selectedBidBreakdownDefinition() !== null ? true : router.parseUrl(redirectTo);
};
