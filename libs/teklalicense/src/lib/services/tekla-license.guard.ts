import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { TeklaLicenseApi } from '../publicapi/TeklaLicenseApi';

@Injectable({
  providedIn: 'root'
})

export class TeklaLicenseGuard implements CanActivate {

  constructor(private licenseApi: TeklaLicenseApi, private router: Router) {
  }

  waitForSession(): Observable<boolean> {
    return this.licenseApi.sessionAcquired$.pipe(
      watch('licensed session', 60),
      filter(acq => acq)
    )
  }

  buildTree(): Observable<UrlTree> {
    const url = 'error';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  waitForValidation(): Observable<boolean | UrlTree> {
    return this.licenseApi.validationComplete$.pipe(
      filter(complete => complete),
      withLatestFrom(this.licenseApi.licenseValid$, this.licenseApi.sessionAcquired$),
      watch('license validation', 60),
      switchMap(([complete, valid, sessionAcq]) => {
        if (valid && !sessionAcq) {
          this.licenseApi.getSession();
          return this.waitForSession();
        }
        else if (valid && sessionAcq) {
          return of(true)
        }
        else {
          return this.buildTree();
        }
      })
    )
  }

  // wait for license activation
  waitForCustomerClaim(): Observable<boolean | UrlTree> {
    return this.licenseApi.customerClaimAcquired$.pipe(
      watch('wait for customer claim', 60),
      filter(acquired => acquired),
      withLatestFrom(this.licenseApi.licenseLoaded$, this.licenseApi.licenseValid$),
      switchMap(([acquired, loaded, valid]) => {
        if (valid) {
          return this.waitForValidation();
        }
        if (acquired || loaded) {
          // rename validate as activation
          this.licenseApi.validate();
          return this.waitForValidation();
        }
        else {
          return of(false);
        }
      })
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForCustomerClaim();
  }
}
