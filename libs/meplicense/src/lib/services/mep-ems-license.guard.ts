import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { MepLicenseApi } from './../../lib/publicapi/MepLicenseApi'

@Injectable({
  providedIn: 'root'
})

export class MepEmsLicenseGuard implements CanActivate {

  constructor(private appApi: MepLicenseApi, private router: Router) {  
  }

  // waitForFlags() : Observable<boolean> {
  //   return this.appApi.featureFlagsAcquired$.pipe(
  //     watch('wait for flags', 60),
  //     filter(acq => acq)
  //   )
  // }

  waitForSession(): Observable<boolean> {
    return this.appApi.sessionAcquired$.pipe(
      watch('licensed session', 60),
      filter(acq => acq)
      // switchMap(  () => {
      //   this.appApi.fetchFeatureFlags();
      //   return this.waitForFlags();
      // }
      //)
    )
  }

  waitForCheckout(): Observable<boolean> {
    return this.appApi.licenseCheckedOut$.pipe(
      watch('wait for license checkout', 60),
      filter(checkedOut => checkedOut),
      switchMap(() => {
        this.appApi.getSession();
       return this.waitForSession();
      })
    )
  }

  buildTree() : Observable<UrlTree> {
    const url = 'licenseError';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }


  waitForValidation(): Observable<boolean | UrlTree> {
    return this.appApi.validationComplete$.pipe(
      filter(complete => complete),
      withLatestFrom(this.appApi.licenseValid$, this.appApi.customer$),
      watch('license validation', 60),
      switchMap( ([complete, valid, customer]) => {
        if (valid) {
          this.appApi.getSession();
          return this.waitForSession();
        }
        else {
          return this.buildTree();
        }
      } )
    )
  }


  waitForCustomerClaim(): Observable<boolean | UrlTree> {
    return this.appApi.customerClaimAcquired$.pipe(
      watch('wait for customer claim', 60),
      filter(acquired => acquired),
      withLatestFrom(this.appApi.licenseLoaded$, this.appApi.customer$),
      switchMap(([acquired, loaded, customer]) => {
        if (loaded) {
          this.appApi.validate();
          return this.waitForValidation();
        }
        else {
          this.appApi.checkout(customer.sku);
          return this.waitForCheckout();
        }
      })
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    this.appApi.clearSession();
    return this.waitForCustomerClaim();
  }

}
