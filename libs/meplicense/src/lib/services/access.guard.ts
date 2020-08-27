import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, combineLatest, of } from 'rxjs';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { switchMap } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable({
  providedIn: 'root'
})
export class AccessGuard implements CanActivate {
  constructor(private mepLicenseApi: MepLicenseApi, private logsFacade: LogsFacade, private router: Router) {}

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return combineLatest([
      this.mepLicenseApi.customerSelected$,
      this.mepLicenseApi.licenseCheckedOut$,
      this.mepLicenseApi.sessionAcquired$,
      this.mepLicenseApi.isValidRegion$,
      this.mepLicenseApi.flagsByGroupLoaded$
    ]).pipe(
      switchMap(([isSelectedCustomer, isLicenseCheckedOut, isSessionAcquired, isValidRegion, flagsByGroupLoaded]) => {
        if (isSelectedCustomer && isLicenseCheckedOut && isSessionAcquired && isValidRegion && flagsByGroupLoaded) {
          return of(true);
        } else {
          if (!isSelectedCustomer) {
            return this.buildTree('customers');
          }
          if (!isValidRegion) {
            return this.buildTree('region');
          }
          if (!flagsByGroupLoaded) {
            this.logsFacade.saveLog('No flags by group loaded', 'error');
            this.mepLicenseApi.featureFlagError();
            return of(false);
          }
          return this.buildTree('licenseError');
        }
      })
    );
  }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
