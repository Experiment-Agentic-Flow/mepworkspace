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

  // rename appApi as licenseApi
  constructor(private appApi: TeklaLicenseApi, private router: Router) {
  }

  waitForSession(): Observable<boolean> {
    return this.appApi.sessionAcquired$.pipe(
      watch('licensed session', 60),
      filter(acq => acq)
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

  buildTree(): Observable<UrlTree> {
    const url = 'error';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }


  waitForValidation(): Observable<boolean | UrlTree> {
    return this.appApi.validationComplete$.pipe(
      filter(complete => complete),
      withLatestFrom(this.appApi.licenseValid$, this.appApi.customer$, this.appApi.sessionAcquired$),
      watch('license validation', 60),
      switchMap(([complete, valid, customer, sessionAcq]) => {
        if (valid && !sessionAcq) {
          this.appApi.getSession();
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
    return this.appApi.customerClaimAcquired$.pipe(
      watch('wait for customer claim', 60),
      filter(acquired => acquired),
      withLatestFrom(this.appApi.licenseLoaded$, this.appApi.customer$, this.appApi.licenseValid$),
      switchMap(([acquired, loaded, customer, valid]) => {
        if (valid) {
          return this.waitForValidation();
        }
        if (acquired || loaded) {
          // rename validate as activation
          this.appApi.validate();
          return this.waitForValidation();
        }
        else {
          // this.appApi.checkout(customer.sku);
          return this.waitForCheckout();
        }
      })
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForCustomerClaim();
  }

}
