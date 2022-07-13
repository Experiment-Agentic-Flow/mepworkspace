import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Observable, combineLatest, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AccessGuard implements CanActivate {
  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private router: Router) {}

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return combineLatest([
    //  this.customerFacade.customerSelected$,
      this.licenseFacade.licenseCheckedOut$,
      this.mepAuthenticationFacade.sessionAcquired$,
      //this.appSettingsFacade.isValidRegion$,
    ]).pipe(
      switchMap(([isSelectedCustomer, isLicenseCheckedOut/*, isSessionAcquired, isValidRegion*/]) => {
        if (/*isSelectedCustomer &&*/ isLicenseCheckedOut /*&& isSessionAcquired && isValidRegion*/) {
          return of(true);
        } else {
          //if (!isSelectedCustomer) {
          //  return this.buildTree('customers');
         // }
          if (isLicenseCheckedOut /*&& !isValidRegion && isSessionAcquired*/) {
            return this.buildTree('libraries');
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
