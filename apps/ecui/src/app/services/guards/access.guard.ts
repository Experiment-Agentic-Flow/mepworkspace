import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ROUTE_PATHS } from '../../app.constants';

@Injectable({
  providedIn: 'root',
})
export class AccessGuard implements CanActivate {
  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private router: Router
  ) {}

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return combineLatest([
      this.customerFacade.customerSelected$,
      this.licenseFacade.licenseCheckedOut$,
      this.mepAuthenticationFacade.sessionAcquired$,
    ]).pipe(
      switchMap(([isSelectedCustomer, isLicenseCheckedOut]) => {
        if (isSelectedCustomer && isLicenseCheckedOut) {
          return of(true);
        } else {
          if (!isSelectedCustomer) {
            return this.buildTree(ROUTE_PATHS.CUSTOMERS);
          }
          if (isLicenseCheckedOut) {
            return this.buildTree(ROUTE_PATHS.LIBRARIES);
          }
          return this.buildTree(ROUTE_PATHS.API_ERROR);
        }
      })
    );
  }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
