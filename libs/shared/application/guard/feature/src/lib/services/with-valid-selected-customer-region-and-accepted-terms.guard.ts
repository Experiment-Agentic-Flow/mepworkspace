import { inject } from '@angular/core';
import { CanActivateFn, Params, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export const canActivateWithValidSelectedCustomerRegionAndAcceptedTerms: CanActivateFn = (route, state) => {
  const customerFacade = inject(CustomerFacade);
  const licenseFacade = inject(LicenseFacade);
  const termsOfServiceFacade = inject(TermsOfServiceFacade);
  const mepAuthenticationFacade = inject(MepAuthenticateFacade);
  const appSettingsFacade = inject(ApplicationSettingsFacade);
  const router = inject(Router);

  return combineLatest([
    customerFacade.customerSelected$,
    licenseFacade.licenseCheckedOut$,
    mepAuthenticationFacade.sessionAcquired$,
    appSettingsFacade.isValidRegion$,
    termsOfServiceFacade.isTermsAccepted$,
  ]).pipe(
    switchMap(([isSelectedCustomer, isLicenseCheckedOut, isSessionAcquired, isValidRegion, isTermsAccepted]) => {
      if (isSelectedCustomer && isLicenseCheckedOut && isSessionAcquired && isTermsAccepted && isValidRegion) {
        return of(true);
      } else {
        if (!isSelectedCustomer) {
          if (state.url.includes('create-estimate')) {
            return buildTree('customers', { returnUrl: state.url } as Params);
          } else {
            return buildTree('customers');
          }
        }
        if (!isValidRegion && isLicenseCheckedOut && isSessionAcquired) {
          return buildTree('region');
        }
        if (!isTermsAccepted) {
          mepAuthenticationFacade.logout();
          return of(false);
        }
        return buildTree('apiError');
      }
    })
  );

  function buildTree(url: string, queryParams?: Params) {
    const tree: UrlTree = router.parseUrl(url);
    tree.queryParams = queryParams ?? {};
    return of(tree);
  }
};
