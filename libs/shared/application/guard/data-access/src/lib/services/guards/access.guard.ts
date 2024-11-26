import { Injectable } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade, PreviousRouteService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AccessGuard  {
  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private termsOfServiceFacade: TermsOfServiceFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router,
    private previousRouteService: PreviousRouteService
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
            console.log('previous url', this.previousRouteService.previousUrl);
            return this.buildTree('customers?previousUrl=' + this.previousRouteService.previousUrl);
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
      })
    );
  }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
