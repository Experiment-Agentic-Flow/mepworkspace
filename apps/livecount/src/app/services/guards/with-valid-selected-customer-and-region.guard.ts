import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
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
          return buildTree('customers');
        }
        if (!isValidRegion && isLicenseCheckedOut && isSessionAcquired) {
          return buildTree('region');
        }
        return buildTree('apiError');
      }
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
