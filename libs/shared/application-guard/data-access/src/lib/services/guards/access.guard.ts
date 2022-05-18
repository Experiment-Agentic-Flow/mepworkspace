import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { TermsOfServiceFacade } from '@hcworkspace/shared/terms-of-service/data-access';
import { Observable, combineLatest, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AccessGuard implements CanActivate {
  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private termsOfServiceFacade: TermsOfServiceFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router
  ) {}

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return combineLatest([
      this.customerFacade.customerSelected$,
      this.licenseFacade.licenseCheckedOut$,
      this.mepAuthenticationFacade.sessionAcquired$,
      this.appSettingsFacade.isValidRegion$,
      this.termsOfServiceFacade.isTermsAccepted$,
    ]).pipe(
      switchMap(([isSelectedCustomer, isLicenseCheckedOut, isSessionAcquired, isValidRegion, isTermsAccepted]) => {
        if (isSelectedCustomer && isLicenseCheckedOut && isSessionAcquired && isTermsAccepted && isValidRegion) {
          return of(true);
        } else {
          if (!isSelectedCustomer) {
            return this.buildTree('customers');
          }
          if (!isValidRegion && isLicenseCheckedOut && isSessionAcquired) {
            return this.buildTree('region');
          }
          if (!isTermsAccepted) {
            this.mepAuthenticationFacade.logoutStart();
            return of(false);
          }
          return this.buildTree('apiError');
        }
      })
    );
  }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
