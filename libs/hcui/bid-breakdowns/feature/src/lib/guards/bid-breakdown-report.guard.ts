import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { Observable, of } from 'rxjs';

export const BidBreakdownReportGuard: CanActivateFn = (): Observable<boolean | UrlTree> => {
  const facade = inject(BidBreakdownFacade);
  const router = inject(Router);

  //TODO update to check BidBreakdownFacade.selectedBidBreakdownDefinition() 
  //return facade.selectedBidBreakdownDefinition() !== null ? of(true) : of(router.parseUrl('bid-breakdown-view'));
  return of(true);
};
