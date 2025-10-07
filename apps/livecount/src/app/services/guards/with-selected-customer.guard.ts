import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export const canActivateWithSelectedCustomer: CanActivateFn = () => {
  const customerFacade = inject(CustomerFacade);
  const router = inject(Router);

  return customerFacade.customerSelected$.pipe(
    switchMap((isSelectedCustomer) => {
      if (!isSelectedCustomer) {
        return buildTree(ROUTE_PATHS.CUSTOMERS);
      }

      return of(true);
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
