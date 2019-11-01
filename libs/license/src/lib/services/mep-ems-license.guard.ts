import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { CustomerFacade, LicenseFacade, AuthFacade } from '@hcworkspace/persist';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';

@Injectable({
  providedIn: 'root'
})

export class MepEmsLicenseGuard implements CanActivate {

  constructor(private customerService: CustomerFacade, private licenseService: LicenseFacade, private authService: AuthFacade, private router: Router) {  
  }

  waitForFlags() : Observable<boolean> {
    return this.licenseService.featureFlagsAcquired$.pipe(
      watch('wait for flags', 60),
      filter(acq => acq)
    )
  }

  waitForSession(): Observable<boolean> {
    return this.authService.sessionAcquired$.pipe(
      watch('licensed session', 60),
      filter(acq => acq),
      switchMap(  () => {
        this.licenseService.fetchFeatureFlags();
        return this.waitForFlags();
      })
    )
  }

  waitForCheckout(): Observable<boolean> {
    return this.licenseService.licenseCheckedOut$.pipe(
      watch('wait for license checkout', 60),
      filter(checkedOut => checkedOut),
      switchMap(() => {
        this.authService.getSession();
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
    return this.licenseService.validationComplete$.pipe(
      filter(complete => complete),
      withLatestFrom(this.licenseService.licenseValid$, this.customerService.customer$),
      watch('license validation', 60),
      switchMap( ([complete, valid, customer]) => {
        if (valid) {
          this.authService.getSession();
          return this.waitForSession();
        }
        else {
          return this.buildTree();
        }
      } )
    )
  }


  waitForCustomerClaim(): Observable<boolean | UrlTree> {
    return this.licenseService.customerClaimAcquired$.pipe(
      watch('wait for customer claim', 60),
      filter(acquired => acquired),
      withLatestFrom(this.licenseService.loaded$, this.customerService.customer$),
      switchMap(([acquired, loaded, customer]) => {
        if (loaded) {
          this.licenseService.validate();
          return this.waitForValidation();
        }
        else {
          this.licenseService.checkout(customer.sku);
          return this.waitForCheckout();
        }
      })
    )
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    this.authService.clearSession();
    return this.waitForCustomerClaim();
  }

}
