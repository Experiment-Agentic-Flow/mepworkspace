import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, combineLatest, of } from 'rxjs';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AccessGuard implements CanActivate {
  constructor(private mepLicenseApi: MepLicenseApi, private router: Router) {}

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
          if (!isValidRegion && isLicenseCheckedOut && isSessionAcquired) {
            return this.buildTree('region');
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
