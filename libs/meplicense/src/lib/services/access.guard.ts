import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, combineLatest, of } from 'rxjs';
import { MepLicenseApi } from '../publicapi/MepLicenseApi';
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
      this.mepLicenseApi.sessionAcquired$
    ]).pipe(
      switchMap(([isSelectedCustomer, isLicenseCheckedOut, isSessionAcquired]) => {
        if (isSelectedCustomer === true && isLicenseCheckedOut === true && isSessionAcquired === true) {
          return of(true);
        } else {
          if (isSelectedCustomer === false) {
            return this.buildTree('customers');
          } else {
            return this.buildTree('licenseError');
          }
        }
      })
    );
  }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
