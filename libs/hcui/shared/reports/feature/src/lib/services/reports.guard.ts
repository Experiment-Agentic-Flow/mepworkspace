import { inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, CanActivateFn, Router, UrlTree } from '@angular/router';
import { ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Observable, of } from 'rxjs';

export const ReportsGuard: CanActivateFn = (route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> => {
  const reportsFacade = inject(ReportsFacade);
  const router = inject(Router);
  const estimatesApi = inject(EstimatesApi);

  const redirectTo = route.data?.reportsGuard?.redirectTo;

  const finalPrice = toSignal(reportsFacade.closeoutFinalPrice$);

  if (finalPrice() !== null) {
    return of(true);
  } else {
    const selectedEstimate = toSignal(estimatesApi.selectedEstimate$);

    return selectedEstimate() === null ? of(router.parseUrl('')) : of(router.parseUrl(redirectTo));
  }
};
