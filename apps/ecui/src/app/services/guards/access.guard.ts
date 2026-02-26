import { Injectable } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceApi } from '@hcworkspace/shared/platform/terms-of-service/api';
import { Observable, combineLatest, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ROUTE_PATHS } from '../../app.constants';
@Injectable({
  providedIn: 'root',
})
export class AccessGuard {
  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private termsOfServiceApi: TermsOfServiceApi,
    private router: Router
  ) {}

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return combineLatest([
      this.customerFacade.customerSelected$,
      this.licenseFacade.licenseCheckedOut$,
      this.mepAuthenticationFacade.sessionAcquired$,
      this.termsOfServiceApi.isTermsAccepted$,
    ]).pipe(
      switchMap(([isSelectedCustomer, isLicenseCheckedOut, isSessionAcquired, isTermsAccepted]) => {
        if (isSelectedCustomer && isLicenseCheckedOut && isSessionAcquired && isTermsAccepted) {
          return of(true);
        } else {
          if (!isSelectedCustomer) {
            return this.buildTree(ROUTE_PATHS.CUSTOMERS);
          }

          if (isLicenseCheckedOut && isSessionAcquired) {
            return this.buildTree(ROUTE_PATHS.ESTIMATES);
          }

          if (!isTermsAccepted) {
            this.mepAuthenticationFacade.logout();
            return of(false);
          }
          return this.buildTree(ROUTE_PATHS.API_ERROR);
        }
      })
    );
  }

  private buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
