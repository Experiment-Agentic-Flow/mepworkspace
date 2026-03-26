import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';

export const BidBreakdownViewGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const facade = inject(BidBreakdownFacade);
  const router = inject(Router);

  const redirectTo: string = route.data?.bidBreakdownGuard?.redirectTo ?? 'bid-breakdowns';

  return facade.selectedBidBreakdownDefinition() !== null ? true : router.parseUrl(redirectTo);
};
