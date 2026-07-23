import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { combineLatest, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export const canActivateWithValidSelectedCustomerAndRegion: CanActivateFn = () => {
  const customerFacade = inject(CustomerFacade);
  const licenseFacade = inject(LicenseFacade);
  const appSettingsFacade = inject(ApplicationSettingsFacade);
  const mepAuthenticationFacade = inject(MepAuthenticateFacade);
  const router = inject(Router);

  return combineLatest([
    customerFacade.customerSelected$,
    licenseFacade.licenseCheckedOut$,
    mepAuthenticationFacade.sessionAcquired$,
    appSettingsFacade.isValidRegion$,
  ]).pipe(
    switchMap(([isSelectedCustomer, isLicenseCheckedOut, isSessionAcquired, isValidRegion]) => {
      if (isSelectedCustomer && isLicenseCheckedOut && isSessionAcquired && isValidRegion) {
        return of(true);
      } else {
        if (!isSelectedCustomer) {
          return buildTree(ROUTE_PATHS.CUSTOMERS);
        }
        if (!isValidRegion && isLicenseCheckedOut && isSessionAcquired) {
          return buildTree(ROUTE_PATHS.REGION);
        }
        return buildTree(ROUTE_PATHS.API_ERROR);
      }
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
