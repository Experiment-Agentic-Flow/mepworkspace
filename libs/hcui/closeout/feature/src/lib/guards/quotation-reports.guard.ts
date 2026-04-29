import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, UrlTree } from '@angular/router';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Observable, of } from 'rxjs';

export const QuotationReportsGuard: CanActivateFn = (route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> => {
  const closeoutFacade = inject(CloseoutFacade);
  const estimatesApi = inject(EstimatesApi);
  const router = inject(Router);

  const redirectTo = route.data?.reportsGuard?.redirectTo;

  const finalPricing = closeoutFacade.quotationReportFinalPricingTotal;

  if (finalPricing() !== null) {
    return of(true);
  }

  return estimatesApi.selectedEstimate() === null ? of(router.parseUrl('')) : of(router.parseUrl(redirectTo));
};
