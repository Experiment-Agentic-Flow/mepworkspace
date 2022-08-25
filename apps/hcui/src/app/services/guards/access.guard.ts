import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AccessGuard implements CanActivate {
  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private termsOfServiceFacade: TermsOfServiceFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private router: Router
  ) {}

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return combineLatest([
      this.customerFacade.customerSelected$,
      this.licenseFacade.licenseCheckedOut$,
      this.mepAuthenticationFacade.sessionAcquired$,
      this.appSettingsFacade.isValidRegion$,
      this.licenseFacade.flagsByGroupLoaded$,
      this.termsOfServiceFacade.isTermsAccepted$,
    ]).pipe(
      switchMap(
        ([
          isSelectedCustomer,
          isLicenseCheckedOut,
          isSessionAcquired,
          isValidRegion,
          flagsByGroupLoaded,
          isTermsAccepted,
        ]) => {
          if (
            isSelectedCustomer &&
            isLicenseCheckedOut &&
            isSessionAcquired &&
            isValidRegion &&
            flagsByGroupLoaded &&
            isTermsAccepted
          ) {
            return of(true);
          } else {
            if (!isSelectedCustomer) {
              return this.buildTree('customers');
            }
            if (!isValidRegion && isLicenseCheckedOut && isSessionAcquired) {
              return this.buildTree('region');
            }
            if (!isTermsAccepted) {
              this.mepAuthenticationFacade.logout();
              return of(false);
            }
            return this.buildTree('apiError');
          }
        }
      )
    );
  }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
